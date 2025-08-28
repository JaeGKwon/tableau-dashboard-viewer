import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDashboardSchema } from "@shared/schema";
import { z } from "zod";
import axios from "axios";
import { parseString } from "xml2js";
import { promisify } from "util";

const parseXml = promisify(parseString);

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all dashboards
  app.get("/api/dashboards", async (req, res) => {
    try {
      const dashboards = await storage.getAllDashboards();
      res.json(dashboards);
    } catch (error) {
      console.error("Error fetching dashboards:", error);
      res.status(500).json({ message: "Failed to fetch dashboards" });
    }
  });

  // Create a new dashboard
  app.post("/api/dashboards", async (req, res) => {
    try {
      const validatedData = insertDashboardSchema.parse(req.body);
      const dashboard = await storage.createDashboard(validatedData);
      res.status(201).json(dashboard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid dashboard data", errors: error.errors });
      } else {
        console.error("Error creating dashboard:", error);
        res.status(500).json({ message: "Failed to create dashboard" });
      }
    }
  });

  // Update dashboard
  app.put("/api/dashboards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertDashboardSchema.partial().parse(req.body);
      const dashboard = await storage.updateDashboard(id, validatedData);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard not found" });
      }
      
      res.json(dashboard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid dashboard data", errors: error.errors });
      } else {
        console.error("Error updating dashboard:", error);
        res.status(500).json({ message: "Failed to update dashboard" });
      }
    }
  });

  // Delete dashboard
  app.delete("/api/dashboards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteDashboard(id);
      
      if (!success) {
        return res.status(404).json({ message: "Dashboard not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting dashboard:", error);
      res.status(500).json({ message: "Failed to delete dashboard" });
    }
  });

  // Tableau authentication endpoint
  app.post("/api/auth/tableau", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const tableauServerUrl = process.env.TABLEAU_SERVER_URL;
      const siteId = process.env.TABLEAU_SITE_ID || "";
      
      if (!tableauServerUrl) {
        return res.status(500).json({ message: "Tableau Server URL not configured" });
      }

      // Extract base URL from the full Tableau URL (remove dashboard-specific paths)
      // Example: https://prod-useast-b.online.tableau.com/#/site/mxmanalytics/projects/1391457 
      // Should become: https://prod-useast-b.online.tableau.com
      const urlObj = new URL(tableauServerUrl);
      const baseServerUrl = `${urlObj.protocol}//${urlObj.host}`;

      // Create XML payload for Tableau authentication
      const xmlPayload = `
        <tsRequest>
          <credentials name="${username}" password="${password}">
            <site contentUrl="${siteId}" />
          </credentials>
        </tsRequest>
      `;

      // Make authentication request to Tableau Server
      const authUrl = `${baseServerUrl}/api/3.21/auth/signin`;
      console.log(`Attempting authentication to: ${authUrl}`);
      console.log('XML Payload:', xmlPayload.trim());
      
      const authResponse = await axios.post(
        authUrl,
        xmlPayload,
        {
          headers: {
            'Content-Type': 'application/xml',
            'Accept': 'application/xml'
          },
          timeout: 10000,
          validateStatus: function (status) {
            // Accept any status to see what Tableau returns
            return status < 500;
          }
        }
      );

      console.log('Tableau Response Status:', authResponse.status);
      console.log('Tableau Response Headers:', authResponse.headers['content-type']);
      console.log('Tableau Response Data (first 500 chars):', 
        typeof authResponse.data === 'string' 
          ? authResponse.data.substring(0, 500)
          : JSON.stringify(authResponse.data).substring(0, 500)
      );

      // Check if the response is successful
      if (authResponse.status !== 200) {
        if (authResponse.status === 401) {
          return res.status(401).json({ message: "Invalid username or password" });
        }
        throw new Error(`Tableau Server returned status ${authResponse.status}`);
      }

      // Validate that we received XML content
      const contentType = authResponse.headers['content-type'] || '';
      if (!contentType.includes('xml')) {
        console.error('Expected XML response but got:', contentType);
        throw new Error('Tableau Server returned non-XML response');
      }

      // Parse XML response
      const parsedResponse = await parseXml(authResponse.data);
      const credentials = parsedResponse.tsResponse.credentials[0];
      const site = parsedResponse.tsResponse.credentials[0].site[0];
      
      const authToken = credentials.$.token;
      const siteIdFromResponse = site.$.id;
      const userId = parsedResponse.tsResponse.credentials[0].user[0].$.id;
      
      // Fetch user details from Tableau Server
      let userDetails = { name: null, fullName: null, email: null };
      try {
        const userDetailsResponse = await axios.get(
          `${baseServerUrl}/api/3.21/sites/${siteIdFromResponse}/users/${userId}`,
          {
            headers: {
              'X-Tableau-Auth': authToken,
              'Accept': 'application/xml'
            },
            timeout: 5000
          }
        );
        
        if (userDetailsResponse.status === 200) {
          const userDetailsParsed = await parseXml(userDetailsResponse.data);
          const user = userDetailsParsed.tsResponse.user[0].$;
          userDetails = {
            name: user.name || null,
            fullName: user.fullName || user.name || null,
            email: user.email || null
          };
          console.log('User details fetched:', userDetails);
        }
      } catch (detailsError) {
        console.warn('Could not fetch user details:', detailsError.message);
        // Continue with authentication even if user details fail
      }
      
      // Store session in our database with user details
      const sessionData = {
        userId: userId,
        tableauSessionId: authToken,
        isActive: "true",
        expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours (Tableau default)
        userName: userDetails.fullName || userDetails.name,
        userEmail: userDetails.email
      };
      
      console.log('Creating session with data:', sessionData);
      const createdSession = await storage.createUserSession(sessionData);
      console.log('Session created successfully:', createdSession.id);
      
      res.json({
        success: true,
        token: authToken,
        siteId: siteIdFromResponse,
        userId: userId,
        userName: userDetails.fullName || userDetails.name,
        userEmail: userDetails.email,
        expiresAt: sessionData.expiresAt,
        message: "Authentication successful"
      });
    } catch (error) {
      console.error("Error during Tableau authentication:", error);
      
      if (axios.isAxiosError(error)) {
        console.log('Axios Error Details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data ? 
            (typeof error.response.data === 'string' 
              ? error.response.data.substring(0, 200)
              : JSON.stringify(error.response.data).substring(0, 200)
            ) : 'No data',
          code: error.code,
          message: error.message
        });
        
        if (error.response?.status === 401) {
          return res.status(401).json({ message: "Invalid username or password" });
        }
        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
          return res.status(503).json({ message: "Cannot connect to Tableau Server. Please check the server URL." });
        }
        if (error.code === 'ECONNABORTED') {
          return res.status(408).json({ message: "Connection to Tableau Server timed out" });
        }
      }
      
      // If it's an XML parsing error, provide more specific message
      if (error.message && error.message.includes('Unexpected close tag')) {
        return res.status(500).json({ 
          message: "Invalid response from Tableau Server. Please check server configuration." 
        });
      }
      
      res.status(500).json({ 
        message: "Authentication failed", 
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });

  // Check authentication status
  app.get("/api/auth/status", async (req, res) => {
    try {
      const authToken = req.headers['x-tableau-auth'] as string;
      
      if (!authToken) {
        return res.json({ isAuthenticated: false, user: null });
      }
      
      // Check if token exists in our session storage
      const session = await storage.getUserSessionByTableauId(authToken);
      
      if (!session || session.isActive !== "true" || new Date() > new Date(session.expiresAt!)) {
        return res.json({ isAuthenticated: false, user: null });
      }
      
      res.json({
        isAuthenticated: true,
        user: {
          id: session.userId,
          token: authToken,
          name: session.userName,
          email: session.userEmail
        },
        session: {
          expiresAt: session.expiresAt
        }
      });
    } catch (error) {
      console.error("Error checking auth status:", error);
      res.status(500).json({ message: "Failed to check authentication status" });
    }
  });

  // Tableau logout endpoint
  app.post("/api/auth/logout", async (req, res) => {
    try {
      const authToken = req.headers['x-tableau-auth'] as string;
      
      if (!authToken) {
        return res.status(400).json({ message: "No authentication token provided" });
      }
      
      const tableauServerUrl = process.env.TABLEAU_SERVER_URL;
      
      // Sign out from Tableau Server
      if (tableauServerUrl) {
        try {
          await axios.post(
            `${tableauServerUrl}/api/3.21/auth/signout`,
            '',
            {
              headers: {
                'X-Tableau-Auth': authToken,
                'Content-Type': 'application/xml'
              },
              timeout: 5000
            }
          );
        } catch (error) {
          console.warn("Error signing out from Tableau Server:", error);
        }
      }
      
      // Deactivate session in our database
      await storage.deactivateUserSession(authToken);
      
      res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      console.error("Error during logout:", error);
      res.status(500).json({ message: "Logout failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

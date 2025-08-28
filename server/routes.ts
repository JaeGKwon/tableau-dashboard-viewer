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

      // Create XML payload for Tableau authentication
      const xmlPayload = `
        <tsRequest>
          <credentials name="${username}" password="${password}">
            <site contentUrl="${siteId}" />
          </credentials>
        </tsRequest>
      `;

      // Make authentication request to Tableau Server
      const authResponse = await axios.post(
        `${tableauServerUrl}/api/3.21/auth/signin`,
        xmlPayload,
        {
          headers: {
            'Content-Type': 'application/xml',
            'Accept': 'application/xml'
          },
          timeout: 10000
        }
      );

      // Parse XML response
      const parsedResponse = await parseXml(authResponse.data);
      const credentials = parsedResponse.tsResponse.credentials[0];
      const site = parsedResponse.tsResponse.credentials[0].site[0];
      
      const authToken = credentials.$.token;
      const siteIdFromResponse = site.$.id;
      const userId = parsedResponse.tsResponse.credentials[0].user[0].$.id;
      
      // Store session in our database
      const sessionData = {
        userId: userId,
        tableauSessionId: authToken,
        isActive: "true",
        expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000) // 4 hours (Tableau default)
      };
      
      await storage.createUserSession(sessionData);
      
      res.json({
        success: true,
        token: authToken,
        siteId: siteIdFromResponse,
        userId: userId,
        expiresAt: sessionData.expiresAt,
        message: "Authentication successful"
      });
    } catch (error) {
      console.error("Error during Tableau authentication:", error);
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          return res.status(401).json({ message: "Invalid username or password" });
        }
        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
          return res.status(503).json({ message: "Cannot connect to Tableau Server" });
        }
      }
      
      res.status(500).json({ message: "Authentication failed" });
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
        user: { id: session.userId, token: authToken },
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

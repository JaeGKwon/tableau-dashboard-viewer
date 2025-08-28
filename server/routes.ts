import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDashboardSchema } from "@shared/schema";
import { z } from "zod";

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

  // Tableau authentication endpoint (placeholder)
  app.post("/api/auth/tableau", async (req, res) => {
    try {
      // In a real implementation, this would handle Tableau Server authentication
      // For now, return a mock session
      const mockSession = {
        sessionId: "mock-session-" + Date.now(),
        userId: "user-123",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      };
      
      res.json({
        success: true,
        session: mockSession,
        message: "Authentication successful"
      });
    } catch (error) {
      console.error("Error during Tableau authentication:", error);
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Check authentication status
  app.get("/api/auth/status", async (req, res) => {
    try {
      // In a real implementation, check the session validity
      const isAuthenticated = req.headers.authorization ? true : false;
      
      res.json({
        isAuthenticated,
        user: isAuthenticated ? { id: "user-123", name: "John Smith" } : null
      });
    } catch (error) {
      console.error("Error checking auth status:", error);
      res.status(500).json({ message: "Failed to check authentication status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

import { type User, type InsertUser, type Dashboard, type InsertDashboard, type UserSession, type InsertUserSession } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllDashboards(): Promise<Dashboard[]>;
  createDashboard(dashboard: InsertDashboard): Promise<Dashboard>;
  updateDashboard(id: string, dashboard: Partial<InsertDashboard>): Promise<Dashboard | undefined>;
  deleteDashboard(id: string): Promise<boolean>;
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  getUserSessionByTableauId(tableauSessionId: string): Promise<UserSession | undefined>;
  deactivateUserSession(tableauSessionId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private dashboards: Map<string, Dashboard>;
  private userSessions: Map<string, UserSession>;

  constructor() {
    this.users = new Map();
    this.dashboards = new Map();
    this.userSessions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async getAllDashboards(): Promise<Dashboard[]> {
    return Array.from(this.dashboards.values());
  }

  async createDashboard(insertDashboard: InsertDashboard): Promise<Dashboard> {
    const id = randomUUID();
    const dashboard: Dashboard = { 
      ...insertDashboard, 
      id, 
      createdAt: new Date(),
      order: insertDashboard.order || "0",
      isActive: insertDashboard.isActive || "true",
      description: insertDashboard.description || null
    };
    this.dashboards.set(id, dashboard);
    return dashboard;
  }

  async updateDashboard(id: string, updateData: Partial<InsertDashboard>): Promise<Dashboard | undefined> {
    const existing = this.dashboards.get(id);
    if (!existing) return undefined;
    
    const updated: Dashboard = { ...existing, ...updateData };
    this.dashboards.set(id, updated);
    return updated;
  }

  async deleteDashboard(id: string): Promise<boolean> {
    return this.dashboards.delete(id);
  }

  async createUserSession(insertSession: InsertUserSession): Promise<UserSession> {
    const id = randomUUID();
    const session: UserSession = { 
      ...insertSession, 
      id, 
      createdAt: new Date(),
      isActive: insertSession.isActive || "true",
      expiresAt: insertSession.expiresAt || new Date(Date.now() + 4 * 60 * 60 * 1000),
      userId: insertSession.userId || null,
      tableauSessionId: insertSession.tableauSessionId || null
    };
    
    // Store the session
    this.userSessions.set(id, session);
    console.log(`Session created with ID: ${id}, Tableau ID: ${session.tableauSessionId}`);
    console.log(`Total sessions in storage: ${this.userSessions.size}`);
    
    return session;
  }

  async getUserSessionByTableauId(tableauSessionId: string): Promise<UserSession | undefined> {
    console.log(`Looking for session with Tableau ID: ${tableauSessionId}`);
    console.log(`Total sessions in storage: ${this.userSessions.size}`);
    
    const session = Array.from(this.userSessions.values()).find(
      (session) => session.tableauSessionId === tableauSessionId
    );
    
    console.log(`Found session:`, session ? `ID: ${session.id}, Active: ${session.isActive}` : 'Not found');
    return session;
  }

  async deactivateUserSession(tableauSessionId: string): Promise<boolean> {
    const session = await this.getUserSessionByTableauId(tableauSessionId);
    if (session) {
      session.isActive = "false";
      this.userSessions.set(session.id, session);
      return true;
    }
    return false;
  }
}

export const storage = new MemStorage();

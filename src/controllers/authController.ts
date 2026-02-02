import { Request, Response } from 'express';

export class AuthController {
  static async register(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async login(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async refreshToken(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async getProfile(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async updateProfile(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async changePassword(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }

  static async logout(req: Request, res: Response) {
    res.status(501).json({ error: 'Not implemented' });
  }
}


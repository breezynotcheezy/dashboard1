import { Octokit } from '@octokit/rest';
import { OAuthApp } from '@octokit/oauth-app';
import simpleGit from 'simple-git';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
  language: string | null;
  updated_at: string;
}

export interface ClassicalCryptoMatch {
  file: string;
  line: number;
  match: string;
  type: 'algorithm' | 'library' | 'function';
  severity: 'high' | 'medium' | 'low';
  description: string;
}

export interface ScanResult {
  repository: string;
  scanId: string;
  timestamp: string;
  totalFiles: number;
  scannedFiles: number;
  matches: ClassicalCryptoMatch[];
  summary: {
    high: number;
    medium: number;
    low: number;
  };
}

class GitHubService {
  private oauthApp: OAuthApp;
  private tempDir: string;

  // Classical crypto patterns to detect
  private readonly cryptoPatterns = [
    // Algorithms
    { pattern: /\b(DES|3DES|TripleDES)\b/gi, type: 'algorithm', severity: 'high', description: 'DES/3DES encryption detected - deprecated and insecure' },
    { pattern: /\bRC4\b/gi, type: 'algorithm', severity: 'high', description: 'RC4 stream cipher detected - broken and insecure' },
    { pattern: /\bMD5\b/gi, type: 'algorithm', severity: 'high', description: 'MD5 hash function detected - cryptographically broken' },
    { pattern: /\bSHA-?1\b/gi, type: 'algorithm', severity: 'medium', description: 'SHA-1 hash function detected - deprecated for cryptographic use' },
    { pattern: /\bRSA-?1024\b/gi, type: 'algorithm', severity: 'high', description: 'RSA-1024 detected - insufficient key size' },
    { pattern: /\bECB\b/gi, type: 'algorithm', severity: 'medium', description: 'ECB mode detected - insecure block cipher mode' },
    
    // Libraries and functions
    { pattern: /crypto\.createHash\(['"]md5['"]\)/gi, type: 'function', severity: 'high', description: 'Node.js MD5 hash creation' },
    { pattern: /crypto\.createHash\(['"]sha1['"]\)/gi, type: 'function', severity: 'medium', description: 'Node.js SHA-1 hash creation' },
    { pattern: /hashlib\.md5\(/gi, type: 'function', severity: 'high', description: 'Python MD5 hash usage' },
    { pattern: /hashlib\.sha1\(/gi, type: 'function', severity: 'medium', description: 'Python SHA-1 hash usage' },
    { pattern: /MessageDigest\.getInstance\(['"]MD5['"]\)/gi, type: 'function', severity: 'high', description: 'Java MD5 MessageDigest' },
    { pattern: /MessageDigest\.getInstance\(['"]SHA-1['"]\)/gi, type: 'function', severity: 'medium', description: 'Java SHA-1 MessageDigest' },
    { pattern: /Cipher\.getInstance\(['"][^'"]*DES[^'"]*['"]\)/gi, type: 'function', severity: 'high', description: 'Java DES cipher usage' },
    { pattern: /CryptoJS\.(MD5|SHA1|DES|TripleDES|RC4)/gi, type: 'library', severity: 'high', description: 'CryptoJS classical crypto usage' },
    
    // OpenSSL commands
    { pattern: /openssl\s+des\b/gi, type: 'function', severity: 'high', description: 'OpenSSL DES command usage' },
    { pattern: /openssl\s+md5\b/gi, type: 'function', severity: 'high', description: 'OpenSSL MD5 command usage' },
    { pattern: /openssl\s+sha1\b/gi, type: 'function', severity: 'medium', description: 'OpenSSL SHA-1 command usage' },
    
    // Configuration patterns
    { pattern: /ssl_ciphers.*RC4/gi, type: 'algorithm', severity: 'high', description: 'RC4 cipher in SSL configuration' },
    { pattern: /ssl_ciphers.*DES/gi, type: 'algorithm', severity: 'high', description: 'DES cipher in SSL configuration' },
  ];

  constructor() {
    this.oauthApp = new OAuthApp({
      clientType: 'oauth-app',
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    });
    this.tempDir = path.join(process.cwd(), 'temp');
    this.ensureTempDir();
  }

  private async ensureTempDir(): Promise<void> {
    try {
      await fs.access(this.tempDir);
    } catch {
      await fs.mkdir(this.tempDir, { recursive: true });
    }
  }

  async getAuthorizationUrl(state: string): Promise<string> {
    return `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo&state=${state}`;
  }

  async exchangeCodeForToken(code: string): Promise<string> {
    const { token } = await this.oauthApp.createToken({
      code,
    });
    return token;
  }

  async getUserRepos(accessToken: string): Promise<GitHubRepo[]> {
    const octokit = new Octokit({
      auth: accessToken,
    });

    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
    });

    return data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      private: repo.private,
      html_url: repo.html_url,
      description: repo.description,
      language: repo.language,
      updated_at: repo.updated_at,
    }));
  }

  async scanRepository(accessToken: string, repoFullName: string): Promise<ScanResult> {
    const scanId = uuidv4();
    const octokit = new Octokit({
      auth: accessToken,
    });

    // Clone repository to temp directory
    const repoDir = path.join(this.tempDir, scanId);
    const git = simpleGit();
    
    try {
      await git.clone(`https://${accessToken}@github.com/${repoFullName}.git`, repoDir);
      
      const matches: ClassicalCryptoMatch[] = [];
      const scannedFiles = await this.scanDirectory(repoDir, matches);
      
      // Clean up temp directory
      await fs.rm(repoDir, { recursive: true, force: true });
      
      const summary = {
        high: matches.filter(m => m.severity === 'high').length,
        medium: matches.filter(m => m.severity === 'medium').length,
        low: matches.filter(m => m.severity === 'low').length,
      };

      return {
        repository: repoFullName,
        scanId,
        timestamp: new Date().toISOString(),
        totalFiles: scannedFiles.total,
        scannedFiles: scannedFiles.scanned,
        matches,
        summary,
      };
    } catch (error) {
      // Clean up on error
      try {
        await fs.rm(repoDir, { recursive: true, force: true });
      } catch {}
      throw error;
    }
  }

  private async scanDirectory(dirPath: string, matches: ClassicalCryptoMatch[]): Promise<{ total: number; scanned: number }> {
    let totalFiles = 0;
    let scannedFiles = 0;

    const scanFile = async (filePath: string): Promise<void> => {
      totalFiles++;
      
      // Skip binary files and certain directories
      const relativePath = path.relative(dirPath, filePath);
      if (this.shouldSkipFile(relativePath)) {
        return;
      }

      try {
        const content = await fs.readFile(filePath, 'utf-8');
        scannedFiles++;
        
        const lines = content.split('\n');
        lines.forEach((line, lineNumber) => {
          this.cryptoPatterns.forEach(pattern => {
            const match = line.match(pattern.pattern);
            if (match) {
              matches.push({
                file: relativePath,
                line: lineNumber + 1,
                match: match[0],
                type: pattern.type as 'algorithm' | 'library' | 'function',
                severity: pattern.severity as 'high' | 'medium' | 'low',
                description: pattern.description,
              });
            }
          });
        });
      } catch (error) {
        // Skip files that can't be read as text
      }
    };

    const scanDirectory = async (currentDir: string): Promise<void> => {
      const entries = await fs.readdir(currentDir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        
        if (entry.isDirectory()) {
          // Skip certain directories
          if (!this.shouldSkipDirectory(entry.name)) {
            await scanDirectory(fullPath);
          }
        } else if (entry.isFile()) {
          await scanFile(fullPath);
        }
      }
    };

    await scanDirectory(dirPath);
    return { total: totalFiles, scanned: scannedFiles };
  }

  private shouldSkipFile(filePath: string): boolean {
    const skipExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.ico', '.svg', '.pdf', '.zip', '.tar', '.gz', '.exe', '.dll', '.so', '.dylib'];
    const skipFiles = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'];
    
    const ext = path.extname(filePath).toLowerCase();
    const fileName = path.basename(filePath);
    
    return skipExtensions.includes(ext) || skipFiles.includes(fileName);
  }

  private shouldSkipDirectory(dirName: string): boolean {
    const skipDirs = ['node_modules', '.git', '.svn', '.hg', 'dist', 'build', 'target', 'bin', 'obj', '.next', '.nuxt', 'coverage'];
    return skipDirs.includes(dirName);
  }

  async getUserInfo(accessToken: string): Promise<any> {
    const octokit = new Octokit({
      auth: accessToken,
    });

    const { data } = await octokit.rest.users.getAuthenticated();
    return data;
  }
}

export default new GitHubService();

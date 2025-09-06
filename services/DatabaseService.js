import * as SQLite from 'expo-sqlite';

class DatabaseService {
  constructor() {
    this.db = null;
  }

  async initDatabase() {
    try {
      // For expo-sqlite version 11.3.3, use openDatabase (synchronous)
      this.db = SQLite.openDatabase('mobile_paradigm.db');
      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  async createTables() {
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createIssuesTable = `
      CREATE TABLE IF NOT EXISTS issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        priority TEXT NOT NULL,
        status TEXT DEFAULT 'Open',
        location_latitude REAL,
        location_longitude REAL,
        location_address TEXT,
        reported_by TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createCategoriesTable = `
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Use transaction for expo-sqlite 11.3.3
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(createUsersTable);
        tx.executeSql(createIssuesTable);
        tx.executeSql(createCategoriesTable);
      }, reject, async () => {
        // Insert default categories
        await this.insertDefaultCategories();
        // Insert default IT Support user
        await this.insertDefaultUser();
        resolve();
      });
    });
  }

  async insertDefaultCategories() {
    const categories = [
      { name: 'Hardware', description: 'Computer hardware issues' },
      { name: 'Software', description: 'Software and application issues' },
      { name: 'Network', description: 'Network connectivity issues' },
      { name: 'Security', description: 'Security and access issues' },
      { name: 'Other', description: 'Other IT-related issues' }
    ];

    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        categories.forEach(category => {
          tx.executeSql(
            'INSERT OR IGNORE INTO categories (name, description) VALUES (?, ?)',
            [category.name, category.description]
          );
        });
      }, reject, resolve);
    });
  }

  async insertDefaultUser() {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        // Use INSERT OR REPLACE to ensure we have the correct password
        tx.executeSql(
          'INSERT OR REPLACE INTO users (username, password, role) VALUES (?, ?, ?)',
          ['admin', 'Admin@123', 'IT Support']
        );
      }, reject, resolve);
    });
  }

  // User operations
  async authenticateUser(username, password) {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM users WHERE username = ? AND password = ?',
          [username, password],
          (_, { rows }) => {
            resolve(rows.length > 0 ? rows.item(0) : null);
          },
          (_, error) => {
            console.error('Authentication error:', error);
            resolve(null);
          }
        );
      });
    });
  }

  async createUser(username, password, role) {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
          [username, password, role],
          (_, result) => {
            resolve(result.insertId);
          },
          (_, error) => {
            console.error('User creation error:', error);
            reject(error);
          }
        );
      });
    });
  }

  // Issue operations
  async createIssue(issueData) {
    const {
      title,
      description,
      category,
      priority,
      locationLatitude,
      locationLongitude,
      locationAddress,
      reportedBy
    } = issueData;

    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO issues 
           (title, description, category, priority, location_latitude, location_longitude, location_address, reported_by) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [title, description, category, priority, locationLatitude, locationLongitude, locationAddress, reportedBy],
          (_, result) => {
            resolve(result.insertId);
          },
          (_, error) => {
            console.error('Issue creation error:', error);
            reject(error);
          }
        );
      });
    });
  }

  async getAllIssues() {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM issues ORDER BY created_at DESC',
          [],
          (_, { rows }) => {
            const issues = [];
            for (let i = 0; i < rows.length; i++) {
              issues.push(rows.item(i));
            }
            resolve(issues);
          },
          (_, error) => {
            console.error('Get issues error:', error);
            resolve([]);
          }
        );
      });
    });
  }

  // Alias for getAllIssues for compatibility
  async getIssues() {
    return this.getAllIssues();
  }

  async getIssuesByStatus(status) {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC',
          [status],
          (_, { rows }) => {
            const issues = [];
            for (let i = 0; i < rows.length; i++) {
              issues.push(rows.item(i));
            }
            resolve(issues);
          },
          (_, error) => {
            console.error('Get issues by status error:', error);
            resolve([]);
          }
        );
      });
    });
  }

  async updateIssueStatus(issueId, status) {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'UPDATE issues SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [status, issueId],
          (_, result) => {
            resolve(true);
          },
          (_, error) => {
            console.error('Update issue status error:', error);
            resolve(false);
          }
        );
      });
    });
  }

  async getCategories() {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM categories ORDER BY name',
          [],
          (_, { rows }) => {
            const categories = [];
            for (let i = 0; i < rows.length; i++) {
              categories.push(rows.item(i));
            }
            resolve(categories);
          },
          (_, error) => {
            console.error('Get categories error:', error);
            resolve([]);
          }
        );
      });
    });
  }

  async getIssueStats() {
    return new Promise((resolve, reject) => {
      this.db.transaction(tx => {
        let stats = { total: 0, open: 0, inProgress: 0, resolved: 0 };
        let completed = 0;
        const queries = 4;

        const checkComplete = () => {
          completed++;
          if (completed === queries) {
            resolve(stats);
          }
        };

        tx.executeSql(
          'SELECT COUNT(*) as count FROM issues',
          [],
          (_, { rows }) => {
            stats.total = rows.item(0).count;
            checkComplete();
          },
          (_, error) => {
            console.error('Get total issues error:', error);
            checkComplete();
          }
        );

        tx.executeSql(
          'SELECT COUNT(*) as count FROM issues WHERE status = "Open"',
          [],
          (_, { rows }) => {
            stats.open = rows.item(0).count;
            checkComplete();
          },
          (_, error) => {
            console.error('Get open issues error:', error);
            checkComplete();
          }
        );

        tx.executeSql(
          'SELECT COUNT(*) as count FROM issues WHERE status = "In Progress"',
          [],
          (_, { rows }) => {
            stats.inProgress = rows.item(0).count;
            checkComplete();
          },
          (_, error) => {
            console.error('Get in progress issues error:', error);
            checkComplete();
          }
        );

        tx.executeSql(
          'SELECT COUNT(*) as count FROM issues WHERE status = "Resolved"',
          [],
          (_, { rows }) => {
            stats.resolved = rows.item(0).count;
            checkComplete();
          },
          (_, error) => {
            console.error('Get resolved issues error:', error);
            checkComplete();
          }
        );
      });
    });
  }
}

// Create singleton instance
const databaseService = new DatabaseService();
export default databaseService;
class ValidationService {
  // User validation
  static validateUsername(username) {
    const errors = [];
    
    if (!username || username.trim().length === 0) {
      errors.push('Username is required');
    } else {
      if (username.trim().length < 3) {
        errors.push('Username must be at least 3 characters long');
      }
      if (username.trim().length > 50) {
        errors.push('Username must be less than 50 characters');
      }
      if (!/^[a-zA-Z0-9_.-]+$/.test(username.trim())) {
        errors.push('Username can only contain letters, numbers, dots, hyphens, and underscores');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validatePassword(password) {
    const errors = [];
    
    if (!password) {
      errors.push('Password is required');
    } else {
      if (password.length < 6) {
        errors.push('Password must be at least 6 characters long');
      }
      if (password.length > 128) {
        errors.push('Password must be less than 128 characters');
      }
      if (!/(?=.*[a-z])/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
      }
      if (!/(?=.*[A-Z])/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
      }
      if (!/(?=.*\d)/.test(password)) {
        errors.push('Password must contain at least one number');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateEmail(email) {
    const errors = [];
    
    if (!email || email.trim().length === 0) {
      errors.push('Email is required');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errors.push('Please enter a valid email address');
      }
      if (email.trim().length > 254) {
        errors.push('Email address is too long');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Issue validation
  static validateIssueTitle(title) {
    const errors = [];
    
    if (!title || title.trim().length === 0) {
      errors.push('Issue title is required');
    } else {
      if (title.trim().length < 5) {
        errors.push('Issue title must be at least 5 characters long');
      }
      if (title.trim().length > 100) {
        errors.push('Issue title must be less than 100 characters');
      }
      // Check for potentially harmful content
      if (this.containsHarmfulContent(title)) {
        errors.push('Issue title contains inappropriate content');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateIssueDescription(description) {
    const errors = [];
    
    if (!description || description.trim().length === 0) {
      errors.push('Issue description is required');
    } else {
      if (description.trim().length < 10) {
        errors.push('Issue description must be at least 10 characters long');
      }
      if (description.trim().length > 1000) {
        errors.push('Issue description must be less than 1000 characters');
      }
      // Check for potentially harmful content
      if (this.containsHarmfulContent(description)) {
        errors.push('Issue description contains inappropriate content');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateCategory(category, validCategories = []) {
    const errors = [];
    
    if (!category || category.trim().length === 0) {
      errors.push('Category is required');
    } else if (validCategories.length > 0 && !validCategories.includes(category)) {
      errors.push('Please select a valid category');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validatePriority(priority) {
    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
    const errors = [];
    
    if (!priority || priority.trim().length === 0) {
      errors.push('Priority is required');
    } else if (!validPriorities.includes(priority)) {
      errors.push('Please select a valid priority level');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateStatus(status) {
    const validStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
    const errors = [];
    
    if (!status || status.trim().length === 0) {
      errors.push('Status is required');
    } else if (!validStatuses.includes(status)) {
      errors.push('Please select a valid status');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Comprehensive validation methods
  static validateLoginForm(username, password) {
    const usernameValidation = this.validateUsername(username);
    const passwordValidation = this.validatePassword(password);
    
    return {
      isValid: usernameValidation.isValid && passwordValidation.isValid,
      errors: {
        username: usernameValidation.errors,
        password: passwordValidation.errors
      },
      allErrors: [...usernameValidation.errors, ...passwordValidation.errors]
    };
  }

  static validateIssueForm(title, description, category, priority, validCategories = []) {
    const titleValidation = this.validateIssueTitle(title);
    const descriptionValidation = this.validateIssueDescription(description);
    const categoryValidation = this.validateCategory(category, validCategories);
    const priorityValidation = this.validatePriority(priority);
    
    return {
      isValid: titleValidation.isValid && descriptionValidation.isValid && 
               categoryValidation.isValid && priorityValidation.isValid,
      errors: {
        title: titleValidation.errors,
        description: descriptionValidation.errors,
        category: categoryValidation.errors,
        priority: priorityValidation.errors
      },
      allErrors: [
        ...titleValidation.errors,
        ...descriptionValidation.errors,
        ...categoryValidation.errors,
        ...priorityValidation.errors
      ]
    };
  }

  static validateUserRegistrationForm(username, password, confirmPassword, email, role) {
    const usernameValidation = this.validateUsername(username);
    const passwordValidation = this.validatePassword(password);
    const emailValidation = this.validateEmail(email);
    
    const errors = {
      username: usernameValidation.errors,
      password: passwordValidation.errors,
      confirmPassword: [],
      email: emailValidation.errors,
      role: []
    };
    
    // Validate password confirmation
    if (!confirmPassword) {
      errors.confirmPassword.push('Please confirm your password');
    } else if (password !== confirmPassword) {
      errors.confirmPassword.push('Passwords do not match');
    }
    
    // Validate role
    const validRoles = ['IT Support', 'User', 'Admin'];
    if (!role || !validRoles.includes(role)) {
      errors.role.push('Please select a valid role');
    }
    
    const allErrors = [
      ...errors.username,
      ...errors.password,
      ...errors.confirmPassword,
      ...errors.email,
      ...errors.role
    ];
    
    return {
      isValid: allErrors.length === 0,
      errors,
      allErrors
    };
  }

  // Data integrity checks
  static sanitizeInput(input) {
    if (typeof input !== 'string') {
      return input;
    }
    
    return input
      .trim()
      .replace(/[<>"'&]/g, '') // Remove potentially harmful characters
      .substring(0, 1000); // Limit length
  }

  static containsHarmfulContent(text) {
    if (typeof text !== 'string') {
      return false;
    }
    
    const harmfulPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /<object[^>]*>.*?<\/object>/gi,
      /<embed[^>]*>.*?<\/embed>/gi
    ];
    
    return harmfulPatterns.some(pattern => pattern.test(text));
  }

  static validateId(id) {
    const errors = [];
    
    if (!id) {
      errors.push('ID is required');
    } else if (typeof id !== 'number' || id <= 0) {
      errors.push('ID must be a positive number');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // File validation (for future file upload features)
  static validateFile(file, allowedTypes = [], maxSize = 5 * 1024 * 1024) { // 5MB default
    const errors = [];
    
    if (!file) {
      errors.push('File is required');
      return { isValid: false, errors };
    }
    
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      errors.push(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }
    
    if (file.size > maxSize) {
      errors.push(`File size too large. Maximum size: ${maxSize / (1024 * 1024)}MB`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Utility methods
  static formatValidationErrors(errors) {
    if (Array.isArray(errors)) {
      return errors.join('\n');
    }
    
    if (typeof errors === 'object') {
      const allErrors = [];
      Object.keys(errors).forEach(key => {
        if (Array.isArray(errors[key]) && errors[key].length > 0) {
          allErrors.push(`${key}: ${errors[key].join(', ')}`);
        }
      });
      return allErrors.join('\n');
    }
    
    return 'Validation failed';
  }

  static isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  static isValidPhoneNumber(phoneNumber) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phoneNumber?.replace(/[\s\-\(\)]/g, ''));
  }
}

export default ValidationService;
#!/usr/bin/env python3
"""
Quick fix to remove all authentication dependencies
"""
import re

def fix_customers_py():
    """Remove authentication from customers.py"""
    file_path = "app/api/v1/endpoints/customers.py"
    
    with open(file_path, 'r') as f:
        content = f.read()
    
    # Remove all Depends(get_current_user) parameters
    content = re.sub(r',?\s*current_user:\s*\w+\s*=\s*Depends\(get_current_user\)', '', content)
    content = re.sub(r'current_user:\s*\w+\s*=\s*Depends\(get_current_user\),?', '', content)
    
    # Replace current_user.email with "system"
    content = re.sub(r'current_user\.email', '"system"', content)
    
    # Remove logger messages with current_user
    content = re.sub(r'logger\.info\(f"[^"]*\{current_user\.email\}[^"]*"\)', '# AUTH REMOVED: logger message', content)
    
    # Clean up extra commas
    content = re.sub(r',\s*,', ',', content)
    content = re.sub(r'\(\s*,', '(', content)
    content = re.sub(r',\s*\)', ')', content)
    
    with open(file_path, 'w') as f:
        f.write(content)
    
    print("✅ Fixed customers.py - removed all authentication")

if __name__ == "__main__":
    fix_customers_py()

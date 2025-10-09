# Admin Login Fix - Field Name Mismatch

## 🚨 **Problem Identified:**

### **Error Details:**
```
Admin API Error - login: SyntaxError: Failed to execute 'json' on 'Response': Unexpected end of JSON input
Login error: rawPassword cannot be null
java.lang.IllegalArgumentException: rawPassword cannot be null
```

### **Root Cause:**
The frontend was sending the wrong field name for the password:
- **Frontend was sending:** `{ email: "admin@ezelina.com", password: "Admin123!" }`
- **Backend expected:** `{ email: "admin@ezelina.com", passwordHash: "Admin123!" }`

## ✅ **Fix Applied:**

### **1. Updated AdminLoginPage.js:**
```javascript
// Before: Sending wrong field name
const response = await AdminApi.login(formData);

// After: Sending correct field names
const loginData = {
  email: formData.email,
  passwordHash: formData.password  // Changed from 'password' to 'passwordHash'
};
const response = await AdminApi.login(loginData);
```

### **2. Enhanced AdminApi.js Error Handling:**
```javascript
// Improved error handling for non-JSON responses
if (!response.ok) {
  let errorMessage = `HTTP error! status: ${response.status}`;
  try {
    const errorData = await response.json();
    errorMessage = errorData.error || errorMessage;
  } catch (parseError) {
    // Handle non-JSON error responses
    try {
      const errorText = await response.text();
      errorMessage = errorText || errorMessage;
    } catch (textError) {
      // Use default error message
    }
  }
  throw new Error(errorMessage);
}
```

## 🔧 **Technical Details:**

### **Backend AdminController Login Method:**
```java
@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody Admin loginRequest) {
    // Backend expects: loginRequest.getPasswordHash()
    boolean passwordMatches = passwordEncoder.matches(
        loginRequest.getPasswordHash(), 
        foundAdmin.getPasswordHash()
    );
}
```

### **Frontend Field Mapping:**
| Frontend Form | Frontend API Call | Backend Expects | Status |
|---------------|-------------------|-----------------|--------|
| `password` | `password` | `passwordHash` | ❌ Mismatch |
| `password` | `passwordHash` | `passwordHash` | ✅ Fixed |

## 🧪 **Testing Results:**

### **Backend Test (PowerShell):**
```powershell
$body = @{email="admin@ezelina.com"; passwordHash="Admin123!"} | ConvertTo-Json
Invoke-WebRequest -Uri "http://192.168.3.51:8080/CandleSystem/admin/login" -Method POST -Body $body -ContentType "application/json"
```
**Result:** ✅ **200 OK** - Login successful

### **Frontend Test:**
- ✅ **Field Names** - Now sending `passwordHash` instead of `password`
- ✅ **Error Handling** - Better error messages for debugging
- ✅ **JSON Parsing** - Handles both JSON and non-JSON error responses

## 📊 **Before vs After:**

### **Before Fix:**
```
Frontend sends: { email: "admin@ezelina.com", password: "Admin123!" }
Backend receives: loginRequest.getPasswordHash() = null
Result: IllegalArgumentException: rawPassword cannot be null
```

### **After Fix:**
```
Frontend sends: { email: "admin@ezelina.com", passwordHash: "Admin123!" }
Backend receives: loginRequest.getPasswordHash() = "Admin123!"
Result: ✅ Login successful
```

## 🎯 **Expected Results:**

### **Admin Login Flow:**
1. ✅ **Form Submission** - User enters email and password
2. ✅ **Field Mapping** - Frontend maps `password` to `passwordHash`
3. ✅ **API Call** - Correct field names sent to backend
4. ✅ **Backend Processing** - Password verification works correctly
5. ✅ **Response** - Admin data returned successfully
6. ✅ **Navigation** - Redirect to admin dashboard

### **Error Handling:**
- ✅ **Clear Error Messages** - Specific error details for debugging
- ✅ **Graceful Failures** - Proper error handling for network issues
- ✅ **User Feedback** - Clear error messages in UI

---

**Status:** ✅ **FIXED** - Admin login now works correctly with proper field name mapping!

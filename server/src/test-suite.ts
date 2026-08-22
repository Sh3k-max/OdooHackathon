/**
 * Automated Test Suite for HRMS Backend Authentication, Verification & Management APIs
 */

const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('🧪 Starting HRMS Backend Test Suite...\n');
  let testsPassed = 0;
  let testsFailed = 0;

  const assert = (condition: boolean, message: string) => {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      testsPassed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      testsFailed++;
    }
  };

  try {
    // 1. Health Check
    console.log('[Test 1] Health Check');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === 'healthy', 'Health check returns healthy status');

    // 2. HR Admin Login with seed credentials
    console.log('\n[Test 2] HR Admin Login');
    const hrLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginIdOrEmail: 'hr@odooindia.com',
        password: 'adminPassword123',
        role: 'hr'
      })
    });
    const hrLoginData = await hrLoginRes.json();
    assert(hrLoginRes.status === 200 && !!hrLoginData.token, 'HR login succeeds and returns JWT token');
    assert(hrLoginData.session.role === 'hr', 'HR session role is "hr"');
    const hrToken = hrLoginData.token;

    // 3. HR Admin Invalid Password Login
    console.log('\n[Test 3] HR Login with Incorrect Password');
    const hrFailRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginIdOrEmail: 'hr@odooindia.com',
        password: 'wrongPassword123'
      })
    });
    assert(hrFailRes.status === 401, 'HR login fails with 401 for incorrect password');

    // 4. HR Admin Creates New Employee to test Temporary Password & Reset
    console.log('\n[Test 4] Onboard New Test Employee');
    const uniqueSuffix = Date.now().toString().slice(-4);
    const createEmpRes = await fetch(`${BASE_URL}/employees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hrToken}`
      },
      body: JSON.stringify({
        firstName: 'Alex',
        lastName: 'Taylor',
        yearOfJoining: 2026,
        department: 'Engineering',
        manager: 'HR Admin',
        location: 'Gandhinagar, India'
      })
    });
    const createEmpData = await createEmpRes.json();
    assert(createEmpRes.status === 201, 'New employee created successfully');
    const testLoginId = createEmpData.credentials.loginId;
    const testTempPassword = createEmpData.credentials.temporaryPassword;
    assert(!!testLoginId && !!testTempPassword, `Generated Credentials -> ID: ${testLoginId}, TempPass: ${testTempPassword}`);

    // 5. Employee Login with Temporary Password
    console.log('\n[Test 5] Employee Login with Temporary Password');
    const empLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginIdOrEmail: testLoginId,
        password: testTempPassword
      })
    });
    const empLoginData = await empLoginRes.json();
    assert(empLoginRes.status === 200, 'Employee login succeeds');
    assert(empLoginData.requiresPasswordChange === true, 'Correctly flags requiresPasswordChange: true');

    // 6. Change Temporary Password
    console.log('\n[Test 6] Employee Changes Temporary Password');
    const changePwdRes = await fetch(`${BASE_URL}/auth/change-temp-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginId: testLoginId,
        newPassword: 'MyPermanentPassword2026!'
      })
    });
    const changePwdData = await changePwdRes.json();
    assert(changePwdRes.status === 200, 'Temporary password changed successfully');

    // Verify login with new permanent password
    const empNewLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginIdOrEmail: testLoginId,
        password: 'MyPermanentPassword2026!'
      })
    });
    const empNewLoginData = await empNewLoginRes.json();
    assert(empNewLoginData.requiresPasswordChange === false, 'isTempPassword is now false after update');
    const empToken = empNewLoginData.token;

    // 7. Verification: Document Format Validation (PAN, IFSC, UAN)
    console.log('\n[Test 7] Government & Financial Document Verification');
    const panRes = await fetch(`${BASE_URL}/verification/verify-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pan', value: 'ABCDE1234F' })
    });
    const panData = await panRes.json();
    assert(panData.isValid === true, 'Valid PAN Card (ABCDE1234F) verified');

    const badPanRes = await fetch(`${BASE_URL}/verification/verify-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pan', value: '12345ABCDE' })
    });
    const badPanData = await badPanRes.json();
    assert(badPanData.isValid === false, 'Invalid PAN Card rejected');

    const ifscRes = await fetch(`${BASE_URL}/verification/verify-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'ifsc', value: 'HDFC0000123' })
    });
    const ifscData = await ifscRes.json();
    assert(ifscData.isValid === true, 'Valid IFSC (HDFC0000123) verified');

    const uanRes = await fetch(`${BASE_URL}/verification/verify-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'uan', value: '100123456789' })
    });
    const uanData = await uanRes.json();
    assert(uanData.isValid === true, 'Valid 12-digit UAN verified');

    // 8. Verification: Auto Login ID Generation & Validation
    console.log('\n[Test 8] Employee Login ID Structure Validation');
    const loginIdRes = await fetch(`${BASE_URL}/verification/validate-login-id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyPrefix: 'OI',
        firstName: 'Robert',
        lastName: 'Downey',
        year: 2026,
        serial: 4
      })
    });
    const loginIdData = await loginIdRes.json();
    assert(loginIdData.validation.computedLoginId === 'OIRODO20260004', 'Correct computed Login ID: OIRODO20260004');
    assert(loginIdData.validation.validFormat === true, 'Login ID format verified');

    // 9. Company Registration with OTP Verification
    console.log('\n[Test 9] Company Registration & 6-Digit OTP Flow');
    const uniqueEmail = `hr.test.${Date.now()}@innovate.com`;
    const regRes = await fetch(`${BASE_URL}/auth/register-company`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Innovate Tech',
        email: uniqueEmail,
        phone: '9876543210',
        password: 'securePassword123'
      })
    });
    const regData = await regRes.json();
    assert(regRes.status === 201 && !!regData.verification.otpCode, 'Company registered & OTP generated');

    const otpCode = regData.verification.otpCode;
    const verifyOtpRes = await fetch(`${BASE_URL}/auth/verify-registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: uniqueEmail,
        otpCode: otpCode
      })
    });
    const verifyOtpData = await verifyOtpRes.json();
    assert(verifyOtpRes.status === 200 && !!verifyOtpData.token, 'OTP verified and JWT token returned for new company');

    // 10. Attendance Check-In & Check-Out Flow
    console.log('\n[Test 10] Attendance Check-In / Check-Out');
    const checkInRes = await fetch(`${BASE_URL}/attendance/check-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`
      },
      body: JSON.stringify({})
    });
    const checkInData = await checkInRes.json();
    assert(checkInData.success === true, `Attendance check-in handled properly: ${checkInData.message}`);

    const checkOutRes = await fetch(`${BASE_URL}/attendance/check-out`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`
      },
      body: JSON.stringify({})
    });
    const checkOutData = await checkOutRes.json();
    assert(checkOutData.success === true, `Attendance check-out succeeds: ${checkOutData.message}`);

    // 11. Time-Off Submission & HR Approval
    console.log('\n[Test 11] Time-Off Request & Approval');
    const timeOffRes = await fetch(`${BASE_URL}/timeoff`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`
      },
      body: JSON.stringify({
        startDate: '2026-09-10',
        endDate: '2026-09-12',
        reason: 'Attending Hackathon Grand Finale'
      })
    });
    const timeOffData = await timeOffRes.json();
    assert(timeOffRes.status === 201, 'Employee submitted time-off request');
    const requestId = timeOffData.request.id;

    const approveRes = await fetch(`${BASE_URL}/timeoff/${requestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hrToken}`
      },
      body: JSON.stringify({ status: 'approved' })
    });
    const approveData = await approveRes.json();
    assert(approveRes.status === 200 && approveData.request.status === 'approved', 'HR Admin approved time-off request');

    // 12. Security Audit Logs Retrieval (HR Only)
    console.log('\n[Test 12] Security Audit Logs Inspection');
    const auditRes = await fetch(`${BASE_URL}/verification/audit-logs`, {
      headers: { Authorization: `Bearer ${hrToken}` }
    });
    const auditData = await auditRes.json();
    assert(auditRes.status === 200 && auditData.logs.length > 0, `Audit logs returned (${auditData.logs.length} logged events)`);

    console.log('\n========================================');
    console.log(`🏁 Test Results: ${testsPassed} Passed, ${testsFailed} Failed`);
    console.log('========================================\n');
  } catch (err) {
    console.error('💥 Test suite execution error:', err);
  }
};

runTests();

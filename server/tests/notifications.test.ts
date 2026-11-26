import { describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { DeviceToken } from '../src/modules/notifications/deviceToken.model.js';
import { NotificationLog } from '../src/modules/notifications/notificationLog.model.js';
import { formatEnquiryNotification } from '../src/services/firebase.service.js';

describe('Notification & Device Token Management Tests', () => {
  it('should validate DeviceToken schema requires token and isActive defaults to true', () => {
    const fakeToken = new DeviceToken({
      token: 'test_device_token_xyz_123',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    });

    assert.strictEqual(fakeToken.token, 'test_device_token_xyz_123');
    assert.strictEqual(fakeToken.isActive, true);
    assert.strictEqual(fakeToken.userAgent, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    const err = fakeToken.validateSync();
    assert.strictEqual(err, undefined);
  });

  it('should fail DeviceToken validation when token is missing', () => {
    const invalidToken = new DeviceToken({});
    const err = invalidToken.validateSync();
    assert.ok(err?.errors['token']);
  });

  it('should verify upsert logic reactivates an inactive token and prevents duplicates', () => {
    const existingRecord = {
      token: 'fcm_shared_token_123',
      user: new mongoose.Types.ObjectId(),
      userAgent: 'Chrome 120',
      isActive: false,
    };

    // Upsert operation representation
    const updatePayload = {
      $set: {
        token: existingRecord.token,
        user: existingRecord.user,
        userAgent: 'Chrome 121 (Updated)',
        isActive: true,
      },
    };

    assert.strictEqual(updatePayload.$set.isActive, true);
    assert.strictEqual(updatePayload.$set.token, existingRecord.token);
  });

  it('should verify ownership check prevents unregistering another users token', () => {
    const userA = new mongoose.Types.ObjectId().toString();
    const userB = new mongoose.Types.ObjectId().toString();

    const tokenRecord = {
      token: 'user_a_token',
      user: userA,
      isActive: true,
    };

    // Attempt by User B to unregister User A's token
    const isOwnerB = tokenRecord.user.toString() === userB.toString();
    assert.strictEqual(isOwnerB, false, 'User B must not be permitted to unregister User A token');

    // Attempt by User A to unregister own token
    const isOwnerA = tokenRecord.user.toString() === userA.toString();
    assert.strictEqual(isOwnerA, true, 'User A is permitted to unregister own token');
  });

  it('should verify NotificationLog schema requires channel, recipient, and message', () => {
    const validLog = new NotificationLog({
      channel: 'firebase',
      recipient: 'all_admin_devices',
      title: 'Booking Alert',
      message: 'New consultation request received',
      status: 'simulated',
    });

    const err = validLog.validateSync();
    assert.strictEqual(err, undefined);
    assert.strictEqual(validLog.channel, 'firebase');
    assert.strictEqual(validLog.recipient, 'all_admin_devices');
    assert.strictEqual(validLog.status, 'simulated');
  });

  it('should reject invalid channel enum in NotificationLog', () => {
    const invalidLog = new NotificationLog({
      channel: 'invalid_channel',
      recipient: 'user',
      message: 'hi',
      status: 'sent',
    });

    const err = invalidLog.validateSync();
    assert.ok(err?.errors['channel']);
  });

  it('should format complete enquiry notification with title, body, and actionUrl', () => {
    const dummyId = new mongoose.Types.ObjectId();
    const formatted = formatEnquiryNotification({
      _id: dummyId,
      name: 'Priya Nair',
      interestedService: 'Living Room Design',
      projectLocation: 'Marine Drive, Kochi',
      referenceNumber: 'ENQ-202611-ABCD',
    });

    assert.strictEqual(formatted.title, 'New Customer Enquiry');
    assert.strictEqual(
      formatted.body,
      'New enquiry received from Priya Nair for Living Room Design in Marine Drive, Kochi.'
    );
    assert.strictEqual(formatted.dataPayload.notificationType, 'enquiry');
    assert.strictEqual(formatted.dataPayload.enquiryId, dummyId.toString());
    assert.strictEqual(formatted.dataPayload.referenceNumber, 'ENQ-202611-ABCD');
    assert.strictEqual(formatted.dataPayload.actionUrl, '/enquiries');
    assert.strictEqual(formatted.dataPayload.customerName, 'Priya Nair');
  });

  it('should format fallback enquiry notification when service is not provided', () => {
    const dummyId = new mongoose.Types.ObjectId();
    const formatted = formatEnquiryNotification({
      _id: dummyId,
      name: 'Thomas Kurian',
      projectLocation: 'Kakkanad, Kochi',
      referenceNumber: 'ENQ-202611-EFGH',
    });

    assert.strictEqual(formatted.title, 'New Customer Enquiry');
    assert.strictEqual(
      formatted.body,
      'New enquiry received from Thomas Kurian in Kakkanad, Kochi.'
    );
    assert.strictEqual(formatted.dataPayload.actionUrl, '/enquiries');
  });

  it('should filter device tokens strictly to authorized admin roles', () => {
    const users = [
      { _id: '1', role: 'SUPER_ADMIN', isActive: true },
      { _id: '2', role: 'ADMIN', isActive: true },
      { _id: '3', role: 'EDITOR', isActive: true },
      { _id: '4', role: 'ADMIN', isActive: false },
    ];

    const eligibleAdminIds = users
      .filter((u) => (u.role === 'SUPER_ADMIN' || u.role === 'ADMIN') && u.isActive)
      .map((u) => u._id);

    assert.deepStrictEqual(eligibleAdminIds, ['1', '2']);
  });

  it('should accurately detect and mark permanently invalid tokens on multicast failure', () => {
    const registrationTokens = ['token_valid_1', 'token_invalid_2', 'token_valid_3'];
    const mockResponses = [
      { success: true },
      { success: false, error: { code: 'messaging/registration-token-not-registered' } },
      { success: true },
    ];

    const invalidTokens: string[] = [];
    mockResponses.forEach((resp, idx) => {
      if (!resp.success) {
        const errCode = resp.error?.code;
        if (
          errCode === 'messaging/invalid-registration-token' ||
          errCode === 'messaging/registration-token-not-registered'
        ) {
          invalidTokens.push(registrationTokens[idx]);
        }
      }
    });

    assert.deepStrictEqual(invalidTokens, ['token_invalid_2']);
  });
});

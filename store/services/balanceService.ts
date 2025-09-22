import { API_CONFIG } from '../../config/api';
import { authApi } from '../../api/authApi';
import {
  BalancesApiResponse,
  QrScanApiResponse,
  PaymentApiResponse,
  QrScanData,
  PaymentData,
} from '../types/balanceTypes';

class BalanceService {
  // Get user balances for all restaurants
  async getUserBalances(): Promise<BalancesApiResponse> {
    try {
      const response = await authApi.get(API_CONFIG.ENDPOINTS.CLIENT.BALANCE);

      if (__DEV__) {
        console.log('📊 User Balances Response:', response.data);
      }

      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch user balances:', error);
      throw error;
    }
  }

  // Scan QR code and process payment
  async scanQrCode(qrData: QrScanData): Promise<QrScanApiResponse> {
    try {
      const response = await authApi.post(
        API_CONFIG.ENDPOINTS.CLIENT.SCAN_QR,
        qrData
      );

      if (__DEV__) {
        console.log('📱 QR Scan Response:', response.data);
      }

      return response.data;
    } catch (error) {
      console.error('❌ Failed to scan QR code:', error);
      throw error;
    }
  }

  // Process payment
  async processPayment(paymentData: PaymentData): Promise<PaymentApiResponse> {
    try {
      const response = await authApi.post(
        API_CONFIG.ENDPOINTS.CLIENT.PAY,
        paymentData
      );

      if (__DEV__) {
        console.log('💳 Payment Response:', response.data);
      }

      return response.data;
    } catch (error) {
      console.error('❌ Failed to process payment:', error);
      throw error;
    }
  }

  // Gift points to another user
  async giftPoints(
    giftData: PaymentData & { qrCode: string }
  ): Promise<PaymentApiResponse> {
    try {
      const response = await authApi.post(
        API_CONFIG.ENDPOINTS.CLIENT.GIFT,
        giftData
      );

      if (__DEV__) {
        console.log('🎁 Gift Response:', response.data);
      }

      return response.data;
    } catch (error) {
      console.error('❌ Failed to gift points:', error);
      throw error;
    }
  }
}

export const balanceService = new BalanceService();

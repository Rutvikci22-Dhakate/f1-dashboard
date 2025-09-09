import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { config } from '../config/environment';
import {
  ErgastDriversResponse,
  ErgastScheduleResponse,
  ErgastResultsResponse,
} from '../types/ergast';

export class ErgastService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.ergastApiBase,
      timeout: 10000, // 10 second timeout
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'F1-Dashboard-Backend/1.0',
      },
    });
  }

  async getCurrentSchedule(): Promise<ErgastScheduleResponse> {
    try {
      const response: AxiosResponse<ErgastScheduleResponse> = await this.client.get('/current.json');
      return response.data;
    } catch (error) {
      console.error('Error fetching schedule from Ergast API:', error);
      throw new Error('Failed to fetch race schedule');
    }
  }

  async getCurrentDrivers(): Promise<ErgastDriversResponse> {
    try {
      const response: AxiosResponse<ErgastDriversResponse> = await this.client.get('/current/drivers.json');
      return response.data;
    } catch (error) {
      console.error('Error fetching drivers from Ergast API:', error);
      throw new Error('Failed to fetch drivers data');
    }
  }

  async getDriverById(driverId: string): Promise<ErgastDriversResponse> {
    try {
      const response: AxiosResponse<ErgastDriversResponse> = await this.client.get(`/current/drivers/${driverId}.json`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching driver ${driverId} from Ergast API:`, error);
      throw new Error(`Failed to fetch driver data for ${driverId}`);
    }
  }

  async getDriverResults(driverId: string): Promise<ErgastResultsResponse> {
    try {
      const response: AxiosResponse<ErgastResultsResponse> = await this.client.get(`/current/drivers/${driverId}/results.json`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching results for driver ${driverId} from Ergast API:`, error);
      throw new Error(`Failed to fetch results for driver ${driverId}`);
    }
  }
}

// Export singleton instance
export const ergastService = new ErgastService();

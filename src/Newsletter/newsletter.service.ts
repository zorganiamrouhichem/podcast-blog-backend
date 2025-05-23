import { Injectable, HttpException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class NewsletterService {
  async subscribe(email: string, name: string) {
    const apiKey = process.env.CONVERTKIT_API_KEY;
    const formId = process.env.CONVERTKIT_FORM_ID;

    try {
      const response = await axios.post(`https://api.convertkit.com/v3/forms/${formId}/subscribe`, {
        email,
        api_key: apiKey,
        first_name: name,
      });

      return { message: 'Subscribed successfully!', data: response.data };
    } catch (error) {
      console.error(error?.response?.data || error);
      throw new HttpException('Subscription failed.', 400);
    }
  }
}


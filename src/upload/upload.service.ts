import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand, ObjectCannedACL, ListObjectsV2Command, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'; // Import specific S3 classes
import { File } from 'multer'; // Correct import for File
import { ConfigService } from '@nestjs/config'; // Import ConfigService
import { InjectRepository } from '@nestjs/typeorm';
import { TemporaryFile } from 'src/entities/temp.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UploadEpisodeService {
  private s3: S3Client;

  constructor(private readonly configService: ConfigService,
    @InjectRepository(TemporaryFile)
    private readonly tempFileRepository: Repository<TemporaryFile>
  ) {
    // Retrieve credentials from ConfigService and handle undefined values
    const accessKeyId = this.configService.get<string>('DO_ACCESS_KEY');
    const secretAccessKey = this.configService.get<string>('DO_SECRET_KEY');

    if (!accessKeyId || !secretAccessKey) {
      throw new Error('Missing DigitalOcean Spaces credentials');
    }

    // Configure AWS SDK v3 S3 client for DigitalOcean Spaces
    this.s3 = new S3Client({
      region: 'nyc3', // Example region, change based on your Space region
      credentials: {
        accessKeyId, // Ensure the access key is defined
        secretAccessKey, // Ensure the secret key is defined
      },
      endpoint: 'https://nyc3.digitaloceanspaces.com', // Your Space endpoint
    });
  }

  async uploadFile(file: File, folder: string): Promise<any> {
    const fileKey = `${folder}/${Date.now()}-${file.originalname}`;
    const params = {
      Bucket: this.configService.get<string>('DO_BUCKET_NAME'),
      Key: fileKey,
      Body: file.buffer,
      ACL: ObjectCannedACL.public_read,
      ContentType: file.mimetype,
    };

    try {
      const command = new PutObjectCommand(params);
      await this.s3.send(command);

const cdnUrl = this.configService.get<string>('DO_CDN_URL');
const fileUrl = `${cdnUrl}/${fileKey}`;
      const tempFile = new TemporaryFile();
      tempFile.fileKey = fileKey;
      tempFile.fileUrl = fileUrl;
      await this.tempFileRepository.save(tempFile);

      return { Location: fileUrl, Key: fileKey };
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  async uploadArticle(file: File, folder: string): Promise<any> {
    const fileKey = `${folder}/${Date.now()}-${file.originalname}`;
    const params = {
      Bucket: this.configService.get<string>('DO_BUCKET_NAME'),
      Key: fileKey,
      Body: file.buffer,
      ACL: ObjectCannedACL.public_read,
      ContentType: file.mimetype,
    };

    try {
      const command = new PutObjectCommand(params);
      await this.s3.send(command);

const cdnUrl = this.configService.get<string>('DO_CDN_URL');
const fileUrl = `${cdnUrl}/${fileKey}`;
      
  
      return { Location: fileUrl, Key: fileKey };
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }
  

  // Move file from temp to final destination
  async moveFile(tempFileKey: string, finalFileKey: string): Promise<string> {
    const bucketName = this.configService.get<string>('DO_BUCKET_NAME');
  
    const copyParams = {
      Bucket: bucketName,
      CopySource: encodeURIComponent(`${bucketName}/${tempFileKey}`),
      Key: finalFileKey,
      ACL: ObjectCannedACL.public_read,
    };
  
    try {
      await this.s3.send(new CopyObjectCommand(copyParams));
  
      const deleteParams = {
        Bucket: bucketName,
        Key: tempFileKey,
      };
  
      await this.s3.send(new DeleteObjectCommand(deleteParams));
  
      const cdnUrl = this.configService.get<string>('DO_CDN_URL');
return `${cdnUrl}/${finalFileKey}`;

    } catch (error) {
      throw new Error(`Failed to move file: ${error.message}`);
    }
  }
  
   // Method to list all images in a specific folder
   async listImagesInFolder(folder: string): Promise<any[]> {
    const params = {
      Bucket: this.configService.get<string>('DO_BUCKET_NAME'),
      Prefix: folder, // The folder you want to search in (use prefix to simulate folder structure)
    };

    try {
      const command = new ListObjectsV2Command(params);
      const data = await this.s3.send(command);

      // Filter out non-image files (you can use the file extension or MIME type here)
      const imageFiles = data.Contents?.filter((item) => {
        const extension = item.Key?.split('.').pop()?.toLowerCase();
        return ['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension || '');
      }) || [];

      // Map the filtered files to return only necessary details like URL and key
      const imageDetails = imageFiles.map((file) => ({
fileUrl: `${this.configService.get<string>('DO_CDN_URL')}/${file.Key}`,
        fileKey: file.Key,
      }));

      return imageDetails;
    } catch (error) {
      throw new Error(`Failed to list images: ${error.message}`);
    }
  }
 
}

import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class UploadService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    const uploads = files.map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              { folder: 'serene/products', resource_type: 'image' },
              (error, result) => {
                if (error || !result)
                  return reject(
                    error instanceof Error
                      ? error
                      : new Error(error?.message || 'Upload failed'),
                  );
                resolve(result.secure_url);
              },
            )
            .end(file.buffer);
        }),
    );

    try {
      return await Promise.all(uploads);
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Image upload failed',
      );
    }
  }
}

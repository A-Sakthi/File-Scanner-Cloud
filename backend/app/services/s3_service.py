import boto3
import os
import logging
from botocore.exceptions import NoCredentialsError, ClientError
from flask import current_app

class S3Service:
    """Service for handling S3 file operations."""
    
    def __init__(self):
        self.s3_client = None
        self.bucket_name = None
    
    def _initialize_client(self):
        """Initialize S3 client with credentials."""
        if self.s3_client is not None:
            return
            
        try:
            self.s3_client = boto3.client(
                's3',
                region_name=current_app.config.get('AWS_REGION', 'us-east-1'),
                aws_access_key_id=current_app.config.get('AWS_ACCESS_KEY_ID'),
                aws_secret_access_key=current_app.config.get('AWS_SECRET_ACCESS_KEY')
            )
            self.bucket_name = current_app.config.get('AWS_S3_BUCKET')
            
            # Test connection
            self.s3_client.head_bucket(Bucket=self.bucket_name)
            logging.info("S3 service initialized successfully")
            
        except NoCredentialsError:
            logging.error("AWS credentials not found")
            raise
        except ClientError as e:
            logging.error(f"AWS S3 error: {e}")
            raise
    
    def upload_file(self, file_content, key, content_type=None):
        """
        Upload file content to S3.
        
        Args:
            file_content: File content (bytes or file-like object)
            key: S3 object key (file path in bucket)
            content_type: MIME type of the file
            
        Returns:
            str: S3 object URL if successful, None otherwise
        """
        self._initialize_client()
        try:
            extra_args = {}
            if content_type:
                extra_args['ContentType'] = content_type
            
            # Add server-side encryption
            extra_args['ServerSideEncryption'] = 'AES256'
            
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=file_content,
                **extra_args
            )
            
            # Return S3 URL
            return f"s3://{self.bucket_name}/{key}"
            
        except ClientError as e:
            logging.error(f"Failed to upload file to S3: {e}")
            return None
    
    def download_file(self, key):
        """
        Download file content from S3.
        
        Args:
            key: S3 object key
            
        Returns:
            bytes: File content if successful, None otherwise
        """
        self._initialize_client()
        try:
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=key)
            return response['Body'].read()
        except ClientError as e:
            logging.error(f"Failed to download file from S3: {e}")
            return None
    
    def delete_file(self, key):
        """
        Delete file from S3.
        
        Args:
            key: S3 object key
            
        Returns:
            bool: True if successful, False otherwise
        """
        self._initialize_client()
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=key)
            return True
        except ClientError as e:
            logging.error(f"Failed to delete file from S3: {e}")
            return False
    
    def generate_presigned_url(self, key, expiration=3600):
        """
        Generate a presigned URL for file access.
        
        Args:
            key: S3 object key
            expiration: URL expiration time in seconds
            
        Returns:
            str: Presigned URL if successful, None otherwise
        """
        self._initialize_client()
        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': key},
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            logging.error(f"Failed to generate presigned URL: {e}")
            return None

# Global S3 service instance
s3_service = S3Service()
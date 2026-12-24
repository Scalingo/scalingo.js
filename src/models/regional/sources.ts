export interface Source {
  /** Source UUID to pass to Deployments.create() after uploading */
  id: string;
  /** Presigned URL for uploading the archive with PUT */
  upload_url: string;
  /** Deadline to upload the archive and request a deployment, in ISO 8601 format */
  expired_at: string;
}

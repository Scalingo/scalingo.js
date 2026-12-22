interface DeploymentOptions {
  /** String identifying the archive */
  git_ref?: string;
  /** A command to be executed after the deployment and before the app starts */
  postdeploy_hook?: string;
}

export interface CreateParams extends DeploymentOptions {
  /** URL of an already-hosted archive */
  source_url: string;
  source_id?: never;
}

export interface CreateFromSourceParams extends DeploymentOptions {
  /** ID of the uploaded archive, returned by Sources.create() */
  source_id: string;
  source_url?: never;
}

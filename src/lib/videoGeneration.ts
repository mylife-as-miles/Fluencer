// Type definitions for video generator API endpoints

// Common response types
export interface VideoGeneratorSuccessResponse {
    task_id: string;
    status: string;
    model: string;
    timestamp: string;
    estimated_completion_time: string;
    status_url: string;
}

export interface VideoGeneratorErrorResponse {
    success: false;
    error: string;
    details: string;
    model: string;
    prompt: string;
    image_url?: string;
    timestamp: string;
}

// Kling 2.1 Master Image-to-Video types
export interface KlingMasterI2VRequest {
    prompt: string;
    image_url: string;
}

// Kling 2.1 Master Text-to-Video types
export interface KlingMasterT2VRequest {
    prompt: string;
}
import { supabase } from "@/utils/supabaseClient";

/**
 * Uploads a single file to Supabase Storage.
 * @param bucket - The name of the storage bucket.
 * @param file - The file to upload.
 * @returns The public URL of the uploaded file or null if the upload fails.
 */
export const uploadFileToSupabase = async (
  bucket: string,
  file: File
): Promise<string | null> => {
  try {
    const filePath = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (error) {
      console.error("Error uploading file to Supabase:", error);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);
    const publicUrl = publicUrlData.publicUrl;
    console.log("Uploaded file public URL:", publicUrl);
    return publicUrl;
  } catch (error) {
    console.error("Unexpected error uploading file to Supabase:", error);
    return null;
  }
};

/**
 * Uploads multiple files to Supabase Storage.
 * @param bucket - The name of the storage bucket.
 * @param files - The list of files to upload.
 * @returns An array of public URLs for the uploaded files.
 */
export const uploadMultipleFilesToSupabase = async (
  bucket: string,
  files: FileList
): Promise<string[]> => {
  const uploadPromises = Array.from(files).map((file) =>
    uploadFileToSupabase(bucket, file)
  );
  const urls = await Promise.all(uploadPromises);
  return urls.filter((url): url is string => url !== null);
};

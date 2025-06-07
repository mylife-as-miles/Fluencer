async function uploadToCloudinary(files: FileList): Promise<string[]> {
  const uploadPromises: Promise<string>[] = [];
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    console.error(
      "Cloudinary Cloud Name or Upload Preset not configured in environment variables."
    );
    return [];
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const cloudinaryFormData = new FormData();
    cloudinaryFormData.append("file", file);
    cloudinaryFormData.append("upload_preset", uploadPreset);

    uploadPromises.push(
      fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: cloudinaryFormData,
      })
        .then((response) => response.json())
        .then((data) => {
          if (data && data.secure_url) {
            return data.secure_url;
          } else {
            console.error("Cloudinary upload failed:", data);
            throw new Error("Image upload failed");
          }
        })
        .catch((error) => {
          console.error("Error uploading to Cloudinary:", error);
          throw error;
        })
    );
  }

  return Promise.all(uploadPromises);
}

async function uploadVideoToCloudinary(file: File): Promise<string | null> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    console.error(
      "Cloudinary Cloud Name or Upload Preset not configured in environment variables."
    );
    return null;
  }

  const cloudinaryFormData = new FormData();
  cloudinaryFormData.append("file", file);
  cloudinaryFormData.append("upload_preset", uploadPreset);
  cloudinaryFormData.append("resource_type", "video");

  try {
    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
      {
        method: "POST",
        body: cloudinaryFormData,
      }
    );

    const cloudinaryData = await cloudinaryResponse.json();
    if (cloudinaryData && cloudinaryData.secure_url) {
      return cloudinaryData.secure_url;
    } else {
      console.error("Cloudinary video upload failed:", cloudinaryData);
      return null;
    }
  } catch (error) {
    console.error("Error uploading video to Cloudinary:", error);
    return null;
  }
}

async function uploadAudioToCloudinary(file: File): Promise<string | null> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    console.error(
      "Cloudinary Cloud Name or Upload Preset not configured in environment variables."
    );
    return null;
  }

  const cloudinaryFormData = new FormData();
  cloudinaryFormData.append("file", file);
  cloudinaryFormData.append("upload_preset", uploadPreset);
  cloudinaryFormData.append("resource_type", "video");

  try {
    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
      {
        method: "POST",
        body: cloudinaryFormData,
      }
    );

    const cloudinaryData = await cloudinaryResponse.json();
    if (cloudinaryData && cloudinaryData.secure_url) {
      return cloudinaryData.secure_url;
    } else {
      console.error("Cloudinary audio upload failed:", cloudinaryData);
      return null;
    }
  } catch (error) {
    console.error("Error uploading audio to Cloudinary:", error);
    return null;
  }
}

export { uploadToCloudinary, uploadVideoToCloudinary, uploadAudioToCloudinary };

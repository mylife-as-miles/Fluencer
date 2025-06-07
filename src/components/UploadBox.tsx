import React from "react";
import { ReactNode } from "react";

interface UploadBoxProps {
  title: string;
  description?: string;
  icon: ReactNode;
}

const UploadBox: React.FC<UploadBoxProps> = ({ title, description, icon }) => (
  <div className="rounded-md border border-blue-950/80 p-4 flex flex-col items-center justify-center w-full">
    {icon}
    <p className="text-sm font-medium text-gray-100 mt-2">
      {title}
    </p>
    {description && (
      <p className="text-xs text-gray-400 mt-3 text-center">
        {description}
      </p>
    )}
  </div>
);

export default UploadBox;

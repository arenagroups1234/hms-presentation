import React from "react";

type Props = {
  title: string;
  subtitle: string;
  buttonText?: string;
};

const PageHeader: React.FC<Props> = ({ title, subtitle, buttonText }) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-gray-500 text-sm">{subtitle}</p>
      </div>
      {buttonText && (
        <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl">
          {buttonText}
        </button>
      )}
    </div>
  );
};

export default PageHeader;

import React from 'react';

interface ControlCardProps {
  title: string;
  children: React.ReactNode;
}

const ControlCard: React.FC<ControlCardProps> = ({ title, children }) => {
  return (
    <div className="bg-night-light p-4 sm:p-6 rounded-xl shadow-lg mb-6 animate-fade-in">
      <h2 className="text-lg font-semibold text-gray-300 mb-4">{title}</h2>
      {children}
    </div>
  );
};

export default ControlCard;

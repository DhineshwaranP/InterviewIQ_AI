import React from 'react';

export const EmptyState = ({ icon: Icon, title, description, actionText, onAction }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-slate-200  rounded-xl bg-white/50  backdrop-blur-sm max-w-lg mx-auto my-6">
      {Icon && (
        <div className="p-4 bg-blue-500/10 rounded-full text-blue-600  mb-4 animate-bounce">
          <Icon className="h-8 w-8" />
        </div>
      )}
      <h3 className="text-base font-bold text-slate-800 ">{title}</h3>
      <p className="text-xs text-slate-500  mt-2 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg shadow transition-all duration-200 transform hover:scale-105 active:scale-95"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
export default EmptyState;

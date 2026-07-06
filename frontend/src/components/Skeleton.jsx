import React from 'react';

export const CardSkeleton = () => (
  <div className="w-full bg-white  border border-slate-200  p-6 rounded-xl animate-pulse space-y-4">
    <div className="flex justify-between items-center">
      <div className="h-6 w-1/3 bg-slate-200  rounded"></div>
      <div className="h-8 w-12 bg-slate-200  rounded-full"></div>
    </div>
    <div className="space-y-2">
      <div className="h-4 w-full bg-slate-200  rounded"></div>
      <div className="h-4 w-5/6 bg-slate-200  rounded"></div>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="w-full bg-white  border border-slate-200  p-6 rounded-xl animate-pulse space-y-4">
    <div className="h-6 w-1/4 bg-slate-200  rounded"></div>
    <div className="h-48 w-full bg-slate-100  rounded flex items-end justify-between p-4 space-x-2">
      <div className="h-12 w-8 bg-slate-200  rounded"></div>
      <div className="h-24 w-8 bg-slate-200  rounded"></div>
      <div className="h-36 w-8 bg-slate-200  rounded"></div>
      <div className="h-16 w-8 bg-slate-200  rounded"></div>
      <div className="h-28 w-8 bg-slate-200  rounded"></div>
      <div className="h-40 w-8 bg-slate-200  rounded"></div>
    </div>
  </div>
);

export const ListSkeleton = () => (
  <div className="space-y-3 w-full">
    {[1, 2, 3].map((n) => (
      <div key={n} className="flex items-center space-x-4 w-full p-4 border border-slate-100  rounded-lg animate-pulse">
        <div className="rounded-full bg-slate-200  h-10 w-10"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-slate-200  rounded w-1/4"></div>
          <div className="h-3 bg-slate-200  rounded w-1/2"></div>
        </div>
      </div>
    ))}
  </div>
);

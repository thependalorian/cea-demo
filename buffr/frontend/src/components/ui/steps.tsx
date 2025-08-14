import React from 'react';

// Component: Steps
// Purpose: Simple DaisyUI-like steps component for "How it works"
// Location: src/components/ui/steps.tsx

type Step = { title: string; description?: string; icon?: React.ReactNode };

export const Steps: React.FC<{ steps: Step[] }> = ({ steps }) => (
  <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {steps.map((s, i) => (
      <li key={i} className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
        <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-base-200 flex items-center justify-center">
          {s.icon}
        </div>
        <h3 className="text-lg font-semibold mb-2 text-base-content text-center">{i + 1}. {s.title}</h3>
        {s.description && (
          <p className="text-sm text-base-content/70 text-center leading-relaxed">{s.description}</p>
        )}
      </li>
    ))}
  </ol>
);



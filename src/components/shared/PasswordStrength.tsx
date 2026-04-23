
"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, Circle } from 'lucide-react';

interface PasswordRequirement {
  id: string;
  text: string;
  regex: RegExp;
}

const requirements: PasswordRequirement[] = [
  { id: 'length', text: 'Al menos 6 caracteres', regex: /.{6,}/ },
  { id: 'lowercase', text: 'Una letra minúscula', regex: /[a-z]/ },
  { id: 'uppercase', text: 'Una letra mayúscula', regex: /[A-Z]/ },
  { id: 'number', text: 'Un número', regex: /[0-9]/ },
  { id: 'special', text: 'Un carácter especial', regex: /[^a-zA-Z0-9]/ },
];

interface PasswordStrengthProps {
  password?: string;
}

export function PasswordStrength({ password = '' }: PasswordStrengthProps) {
  if (!password) {
    return null;
  }
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
      {requirements.map(req => {
        const isValid = req.regex.test(password);
        return (
          <div
            key={req.id}
            className={cn(
              "flex items-center gap-2 transition-colors",
              isValid ? 'text-green-600' : 'text-muted-foreground'
            )}
          >
            {isValid ? (
              <CheckCircle className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            <span>{req.text}</span>
          </div>
        );
      })}
    </div>
  );
}

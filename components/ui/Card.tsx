import React from 'react';

export function Card({ children, className = '', onClick, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={`rounded-2xl border border-slate-100 bg-white text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}
            onClick={onClick}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardHeader({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`flex flex-col space-y-1.5 p-5 ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardTitle({ children, className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h3 className={`font-bold text-lg leading-tight tracking-tight text-slate-900 ${className}`} {...props}>
            {children}
        </h3>
    );
}

export function CardContent({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`p-5 pt-0 ${className}`} {...props}>
            {children}
        </div>
    );
}

export function CardFooter({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`flex items-center p-5 pt-0 ${className}`} {...props}>
            {children}
        </div>
    );
}

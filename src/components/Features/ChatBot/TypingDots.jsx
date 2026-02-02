import React from "react";

export default function TypingDots() {
    return (
        <div className="flex gap-1 ml-1">
            <span className="dot w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></span>
            <span className="dot w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce delay-100"></span>
            <span className="dot w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce delay-200"></span>
        </div>
    );
}

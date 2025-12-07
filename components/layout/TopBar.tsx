'use client';

interface TopBarProps {
  playerName: string;
  onLogout: () => void;
}

export default function TopBar({ playerName, onLogout }: TopBarProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-green-800 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Logged in as:</span>
          <span className="font-semibold">{playerName}</span>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-1.5 bg-green-700 hover:bg-green-600 text-white text-sm font-medium rounded-md transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}


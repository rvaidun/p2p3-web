# P2P3 Poker

A Next.js implementation of the Peer-to-Peer Poker Protocol (P2P3) as described in `p2p3.md`.

## Features

- Full implementation of all P2P3 protocol processes (A-G)
- Commutative encryption using ElGamal
- Real-time WebSocket communication
- Complete poker game with betting, hand evaluation, and winner determination
- Transaction logging for verification
- Dropout handling and re-keying

## Tech Stack

- **Runtime**: Bun
- **Framework**: Next.js 14+ (App Router) with TypeScript
- **Cryptography**: `bigint-crypto-utils` for modular arithmetic
- **Real-time**: WebSocket server using `ws` package
- **State Management**: Zustand
- **UI**: React with Tailwind CSS

## Getting Started

### Prerequisites

- Bun installed on your system

### Installation

```bash
# Install dependencies
bun install
```

### Development

```bash
# Start the development server
bun run dev
```

The application will be available at `http://localhost:3000`.

### Building for Production

```bash
# Build the application
bun run build

# Start the production server
bun run start
```

## Usage

1. Open the application in your browser
2. Enter your name
3. Create a new game or join an existing game using a game ID
4. The game will start with the Rochambeau protocol to determine the dealer
5. Follow the P2P3 protocol flow:
   - Process A: Deck Generation
   - Process B: Deal
   - Process C: Private Card Reveal
   - Process D: Community Card Selection
   - Process E: Betting
   - Process F: Dropout Handling (if needed)
   - Process G: Rochambeau (for dealer selection)

## Project Structure

```
p2p3-poker/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── game/              # Game pages
│   └── page.tsx           # Landing page
├── lib/
│   ├── crypto/            # Cryptographic operations
│   ├── protocol/          # P2P3 protocol processes
│   ├── game/              # Game engine and state
│   └── ws/                # WebSocket communication
├── components/            # React components
├── hooks/                 # React hooks
└── types/                 # TypeScript types
```

## Protocol Implementation

The implementation follows the P2P3 protocol specification:

- **Process A**: Deck generation with multi-player encryption
- **Process B**: Card dealing with sequential selection
- **Process C**: Private card reveal with self-terminating decryption paths
- **Process D**: Community card selection with public decryption
- **Process E**: Betting rounds with path-based ordering
- **Process F**: Dropout handling with re-keying
- **Process G**: Rochambeau protocol for dealer selection

## Security Considerations

- All cryptographic operations use cryptographically secure randomness
- Keys are managed securely (never exposed except for protocol-required broadcasts)
- Transaction logs enable post-game verification
- Path randomization prevents collusion
- Self-terminating paths for private operations

## Notes

- The current implementation uses ElGamal encryption, which has limitations for true commutative encryption. For production use, consider implementing a fully commutative cryptosystem.
- WebSocket support requires a custom server (see `server.js`)
- The implementation is a full working prototype but may need additional testing and refinement for production use.

## License

MIT


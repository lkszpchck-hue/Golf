# Golf App Backend

## Setup

1. Install MySQL and create a database
2. Update `.env` file with your MySQL credentials
3. Run database setup: `npm run setup-db`
4. Start server: `npm run dev`

## Database Tables

- **users**: User accounts and profiles
- **courses**: Golf courses data
- **games**: Golf games/rounds
- **game_players**: Players in each game
- **scores**: Hole-by-hole scores
- **equipment**: Golf equipment catalog
- **user_clubs**: User's golf clubs

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Golf Data
- `GET /api/courses` - Get all courses
- `GET /api/games` - Get all games
- `POST /api/games` - Create new game
- `GET /api/equipment` - Get equipment
- `GET /api/user/clubs` - Get user's clubs
- `POST /api/user/clubs` - Add user club

### Google Maps Integration
- `GET /api/maps/nearby-courses/:lat/:lng` - Find nearby golf courses
- `GET /api/maps/course-details/:placeId` - Get course details
- `GET /api/maps/directions/:origin/:destination` - Get directions
- `GET /api/maps/geocode/:address` - Convert address to coordinates
- `GET /api/maps/reverse-geocode/:lat/:lng` - Convert coordinates to address

## Demo Login

- Email: demo@gmail.com
- Password: password
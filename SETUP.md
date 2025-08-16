# Interactive Flood Risk Map Setup

## Features Implemented

✅ **Base Map Layers**
- Terrain, Satellite, and Street view toggles
- Smooth transitions between map types

✅ **Search Functionality**
- Search bar for location lookup
- Automatic zoom and center on selected location

✅ **Zoom & Reset Controls**
- Zoom in/out buttons on top-left
- Reset View button to return to default position

✅ **Risk Levels Overlay**
- Legend showing risk levels (Very High, High, Medium, Low)
- Color-coded risk zones (Red, Orange, Yellow, Green)

✅ **Drawing Tools**
- "Draw Risk Zone" tool for creating custom polygons
- Automatic risk color assignment
- "Clear" button to remove all drawings

✅ **Click to Analyze Feature**
- Click anywhere on map for flood risk analysis
- Popup with simulated risk data and recommendations

✅ **UI Enhancements**
- Responsive design with modern UI
- How-to-use instructions section
- Clean, professional layout

## Setup Instructions

### 1. Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Places API
   - Drawing API
4. Create credentials (API Key)
5. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBNUu39fCcqxcU7wj0a2ToMb5LQAHYIXPY
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Development Server

```bash
npm run dev
```

### 4. Open in Browser

Navigate to `http://localhost:3000` to see the interactive flood risk map.

## Usage

1. **Search for Locations**: Use the search bar to find specific cities, states, or landmarks
2. **Switch Map Views**: Click the Terrain, Satellite, or Street buttons
3. **Zoom Controls**: Use the + and - buttons or mouse wheel to zoom
4. **Draw Risk Zones**: Click "Draw Risk Zone" and click on the map to create polygons
5. **Analyze Risk**: Click anywhere on the map to see flood risk analysis
6. **Reset View**: Click "Reset View" to return to the default map position

## Technical Details

- Built with Next.js 15 and TypeScript
- Uses Google Maps JavaScript API with Places and Drawing libraries
- Styled with Tailwind CSS and shadcn/ui components
- Fully responsive design
- Simulated risk data (can be replaced with real API calls)

## Customization

- Risk colors can be modified in the `riskColors` object
- Map center and zoom can be adjusted in `defaultCenter` and `defaultZoom`
- Risk analysis logic can be replaced with real API calls
- Drawing tools can be extended with additional shapes

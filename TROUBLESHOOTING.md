# Troubleshooting Guide

## Map Not Loading Issues

If the map doesn't appear or shows a blank screen, try these solutions:

### Issue 1: Map Container Has No Height

**Symptom:** Blank white area where map should be

**Solution:** The map container needs explicit height. This is already fixed in the code with `h-[500px]` on the map container div.

### Issue 2: Leaflet CSS Not Loading

**Symptom:** Map tiles visible but controls/markers look broken

**Solution:**

1. Make sure `import "leaflet/dist/leaflet.css";` is in `app/layout.tsx`
2. Check browser console for CSS loading errors
3. Clear browser cache and hard refresh (Cmd+Shift+R on Mac)

### Issue 3: Server-Side Rendering Issues

**Symptom:** Errors about `window is not defined` or similar

**Solution:** The MapPicker is already dynamically imported with `ssr: false` in `AddressPopup.tsx`. If issues persist:

- Restart the development server
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

### Issue 4: Map Tiles Not Loading

**Symptom:** Gray background with grid lines but no actual map tiles

**Solutions:**

1. **Check internet connection** - Tiles load from OpenStreetMap servers
2. **CORS issues** - Try a different tile provider
3. **Rate limiting** - OpenStreetMap may temporarily block excessive requests

Alternative tile providers:

```typescript
// In MapPicker.tsx, replace TileLayer with:

// Option 1: Carto Light (no API key)
<TileLayer
  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
  attribution='&copy; OpenStreetMap contributors &copy; CARTO'
/>

// Option 2: Stamen Terrain (no API key)
<TileLayer
  url="https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}.jpg"
  attribution='Map tiles by Stamen Design, CC BY 3.0'
/>
```

### Issue 5: Marker Icons Not Showing

**Symptom:** Selected location works but no marker visible

**Solution:** The icon URLs are already configured in `MapPicker.tsx`. If issues persist:

- Check browser console for 404 errors
- Icons load from unpkg.com CDN
- Check internet connection

### Issue 6: Polygon Not Visible

**Symptom:** Map loads but no blue highlighted area

**Solution:**

- Check that `EXAMPLE_POLYGON` coordinates are valid
- Ensure coordinates are in `[latitude, longitude]` format (e.g., `[37.7749, -122.4194]`)
- Latitude should be between -90 and 90
- Longitude should be between -180 and 180
- Try zooming out on the map
- Check browser console for errors

## Development Server Issues

### Hot Reload Not Working

```bash
# Restart the dev server
# Stop with Ctrl+C, then:
npm run dev
```

### Port Already in Use

```bash
# Kill the process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
npm run dev -- -p 3001
```

### TypeScript Errors

```bash
# Clear TypeScript cache
rm -rf .next
rm -rf node_modules/.cache

# Restart TypeScript server in your editor
# VS Code: Cmd+Shift+P > "TypeScript: Restart TS Server"
```

## Browser Console Debugging

Open browser DevTools (F12 or Cmd+Option+I) and check:

1. **Console Tab** - Look for JavaScript errors
2. **Network Tab** - Check if tiles are loading (look for tile.openstreetmap.org requests)
3. **Elements Tab** - Inspect `.leaflet-container` to verify it has height

## Common Error Messages

### "Cannot read property 'lat' of null"

- The polygon coordinates might be invalid
- Check that your polygon has at least 3 points
- Ensure coordinates are in `[latitude, longitude]` format
- Ensure first and last coordinates are the same

### "Map container is already initialized"

- React strict mode is creating duplicate map instances
- This is handled in the code with the `mounted` state
- Try removing `<React.StrictMode>` if you added it

### "ResizeObserver loop limit exceeded"

- This is a harmless warning from Leaflet
- Safe to ignore, doesn't affect functionality

## Still Having Issues?

1. Check that all dependencies are installed:

   ```bash
   npm install
   ```

2. Clear everything and start fresh:

   ```bash
   rm -rf node_modules .next
   npm install
   npm run dev
   ```

3. Verify your Node.js version:

   ```bash
   node --version  # Should be 18.x or higher
   ```

4. Try in a different browser or incognito mode

5. Check the GitHub issues for similar problems

## Performance Optimization

If the map loads slowly:

1. **Reduce polygon complexity** - Use fewer points
2. **Lower initial zoom** - Try zoom={10} instead of zoom={13}
3. **Preload tiles** - Add `preferCanvas={true}` to MapContainer
4. **Use vector tiles** - Consider Mapbox Vector Tiles for better performance

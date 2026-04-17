# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Option 1: Using Docker Compose (Recommended)

```bash
# 1. Clone or download the project
cd webrtc-mesh-signaling-app

# 2. Build and start the application
docker-compose up --build -d

# 3. Open in browser
# Navigate to http://localhost:3000
```

That's it! The application is ready to use.

### Option 2: Local Development

```bash
# 1. Install Node.js 18+ if not already installed
# Download from https://nodejs.org/

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open in browser
# Navigate to http://localhost:3000
```

---

## 📝 Using the Application

### Create a Room
1. Click "Create New Room" on the home page
2. You'll automatically join the new room
3. Grant camera/microphone permissions when prompted
4. Share the URL with others to invite them

### Join a Room
1. Paste the room URL in your browser
2. Or click "Join Room" and enter the room ID
3. Grant camera/microphone permissions
4. Wait for other participants

### During a Call
- **Mute**: Click the microphone button 🎤
- **Camera**: Click the camera button 📹
- **Chat**: Click the chat button 💬
- **End Call**: Click the phone button 📞

---

## 🧪 Testing Multi-Peer Calls

### Test with Multiple Tabs (One Computer)
```
1. Open http://localhost:3000 in Tab A
2. Create a new room (get URL)
3. Open same URL in Tab B
4. See both videos appear
5. (Optional) Open in Tab C and D for 4-peer call
```

### Test with Multiple Computers
```
1. Get your computer's IP: 
   - Windows: Run "ipconfig" in cmd, look for IPv4
   - Mac/Linux: Run "ifconfig" or "hostname -I"

2. On Computer B, navigate to:
   http://<YOUR_IP>:3000

3. Follow the same room URL from Computer A
```

---

## 🐳 Docker Commands

```bash
# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down

# Rebuild the image
docker-compose up --build -d

# Check container health
docker ps

# Remove everything including volumes
docker-compose down -v
```

---

## 🔧 Environment Setup

If you need to customize settings:

```bash
# Copy the example file
cp .env.example .env.local

# Edit the file with your values
nano .env.local  # or use your preferred editor
```

Available variables:
- `PORT` - Server port (default: 3000)
- `NEXT_PUBLIC_STUN_SERVER` - STUN server URL

---

## ✅ Verify Installation

### Docker Running
```bash
# Should return health status
curl http://localhost:3000/api/health
# Expected response: {"status":"ok","timestamp":"..."}
```

### Check Container
```bash
# Should show container as "healthy"
docker ps
```

---

## 🐛 Common Issues

### "Permission denied" on microphone/camera
- Click "Allow" when browser asks for permissions
- Check browser settings for camera/microphone access
- Ensure no other app is using the camera

### "Connection refused"
- Check if port 3000 is available
- Change PORT in .env.local if needed
- Make sure Docker daemon is running

### "No sound" or "Black video"
- Verify permissions are granted
- Stop other video apps (Zoom, Teams, etc.)
- Refresh browser and try again
- Check browser's device settings

### Docker won't start
- Ensure Docker Desktop is running
- Check system resources (CPU, RAM available)
- Try `docker-compose down` then `docker-compose up --build -d`

---

## 📊 Testing Checklist

- [ ] Local video appears
- [ ] Microphone mute works
- [ ] Camera toggle works  
- [ ] Two peers can see each other
- [ ] Chat messages send/receive
- [ ] Hangup button ends call
- [ ] Status indicator shows correct state
- [ ] 4-peer call works (grid layout)

---

## 📚 Need More Help?

See the full documentation in `README.md` for:
- Detailed architecture explanation
- API reference
- Troubleshooting guide
- Performance optimization tips
- Security considerations

---

## 🎯 What's Next?

### For Development
- Check out the code structure in `README.md`
- Review the requirements checklist in `REQUIREMENTS_CHECKLIST.md`
- Modify components in the `components/` directory
- Add custom hooks in the `lib/` directory

### For Deployment
- Use Docker Compose for production
- Configure environment variables
- Set up a reverse proxy (nginx)
- Enable HTTPS/WSS for security
- Configure firewall rules

---

**Happy video chatting! 🎥**

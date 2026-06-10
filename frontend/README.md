# Database Defense Agent UI

A modern, highly animated React-based frontend for a database IDS/IPS (Intrusion Detection/Prevention System). This application provides real-time monitoring, threat detection visualization, AI-powered analysis, and automated defense mechanisms for database security.

## 🚀 Features

### Core Dashboard
- **Real-time Database Monitoring**: Live metrics for queries, threats, and sessions
- **Animated Traffic Visualization**: Visual representation of data packet flows
- **Dynamic Charts**: Query rate trends and attack distribution
- **System Status**: Real-time health monitoring

### Threat Detection
- **Real-time Alerts**: Animated threat notifications with pulsing effects
- **Attack History**: Detailed log of detected threats
- **Risk Scoring**: Color-coded severity levels
- **Threat Statistics**: Aggregate threat metrics

### AI Analysis Panel
- **Query Analysis**: Pattern recognition and anomaly detection
- **Risk Evaluation**: Threat database and signature matching
- **Decision Output**: Allow/Block/Monitor recommendations
- **Terminal-Style Logs**: Real-time system event monitoring

### Defense Actions
- **Quick Actions**: Block query, terminate session, flag user
- **Defense History**: Complete audit trail of defensive measures
- **Active Strategies**: Adaptive filtering, rate limiting, anomaly isolation
- **Action Execution**: Immediate response to threats

### Attack Simulation
- **Simulation Mode**: Generate realistic database attacks
- **Attack Types**: SQL Injection, Brute Force, Query Flooding
- **Multi-Agent System**:
  - **Attacker Agent**: Generates simulated attacks
  - **Defender Agent**: Executes protection measures
  - **Monitor Agent**: Observes and logs all activity
- **Controllable Interface**: Start/stop simulation with real-time feedback

### Language & Theme
- **Dark/Light Mode**: Toggle between dark (default) and light themes
- **Multi-language Support**: English and Arabic (RTL support)
- **Seamless Switching**: All UI elements update instantly

## 📋 Technology Stack

- **React 18**: Modern functional components with hooks
- **Framer Motion**: Rich, smooth animations
- **Tailwind CSS**: Utility-first styling with custom cybersecurity theme
- **Recharts**: Data visualization and charting
- **i18next**: Internationalization (English/Arabic)
- **Lucide React**: Modern icon library

## 🎨 Design Highlights

- **Cybersecurity Aesthetic**: Neon colors, glassmorphism effects, glow effects
- **Dark-first Design**: Primary theme with full light mode support
- **Smooth Animations**: Page transitions, component reveals, data flows
- **Responsive Layout**: Mobile, tablet, and desktop optimized
- **Accessibility**: Proper contrast ratios and semantic HTML

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ and npm 8+
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Steps

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser**:
   - The application will automatically open at `http://localhost:3000`
   - If not, manually navigate to that URL

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

## 🎮 Usage Guide

### Main Dashboard
- View real-time metrics: Total queries, suspicious queries, threat level, active sessions
- Monitor animated traffic flow between database nodes
- Analyze query trends and attack distribution charts
- Check system health status

### Threat Detection View
- Monitor active threats with real-time alerts
- View threat details: Attack type, source IP, risk score, timestamp
- Access threat history for analysis
- Track threat statistics

### AI Analysis Panel
- Monitor query analysis results in real-time
- View risk evaluation metrics
- See system decisions (Allow/Block/Monitor)
- Follow system logs with terminal-style output

### Defense Actions
- Execute immediate defensive measures
- Block suspicious queries
- Terminate compromised sessions
- Flag users for review
- Monitor defense strategy status

### Simulation Mode
1. Click "Run Simulation" button
2. Select attack type (SQL Injection, Brute Force, or Query Flooding)
3. Watch the system detect and respond to attacks
4. Monitor all three agents (Attacker, Defender, Monitor)
5. Review system logs and defense actions
6. Click "Stop Simulation" when done

### Settings
- Toggle between Dark Mode and Light Mode
- Switch between English and Arabic (full RTL support)
- View system information
- Configure advanced settings
- Test database connection

## 📂 Project Structure

```
frontend/
├── public/
│   └── index.html              # HTML entry point
├── src/
│   ├── components/              # Reusable React components
│   │   ├── Header.jsx          # Navigation header
│   │   ├── MetricCard.jsx      # Metric display component
│   │   ├── TrafficVisualization.jsx  # Animated traffic
│   │   ├── Charts.jsx          # Data visualization
│   │   ├── ThreatAlert.jsx     # Alert notifications
│   │   └── TerminalLog.jsx     # Terminal-style logs
│   ├── pages/                   # Page/view components
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── ThreatDetection.jsx # Threat monitoring
│   │   ├── AIAnalysis.jsx      # AI analysis panel
│   │   ├── DefenseActions.jsx  # Defense controls
│   │   ├── SimulationPanel.jsx # Attack simulation
│   │   └── Settings.jsx        # Settings page
│   ├── context/                 # React context providers
│   │   ├── ThemeContext.jsx    # Theme and language
│   │   └── SimulationContext.jsx  # Simulation state
│   ├── i18n/                    # Internationalization
│   │   ├── config.js           # i18n configuration
│   │   └── locales/            # Translation files
│   │       ├── en.json         # English translations
│   │       └── ar.json         # Arabic translations
│   ├── App.jsx                 # Main app component
│   ├── index.js                # App entry point
│   └── index.css               # Global styles
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── package.json                # Dependencies and scripts
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

## 🎨 Color Scheme

### Primary Colors
- **Neon Blue**: `#00d9ff` - Main accent color
- **Neon Cyan**: `#00f0ff` - Secondary accent
- **Neon Green**: `#00ff41` - Success states
- **Red**: `#ff0050` - Alert/danger states

### Background Colors
- **Dark Background**: `#0f172a`
- **Dark Card**: `#1e293b`
- **Dark Border**: `#334155`

## 🔧 Configuration

### Tailwind CSS
Customize colors and animations in `tailwind.config.js`:
- Modify color values
- Add new animation keyframes
- Adjust spacing and sizing

### Internationalization
Add new languages or modify translations:
1. Create new language file in `src/i18n/locales/`
2. Add language code to i18n configuration
3. Add language toggle option

### Theme Customization
Modify theme behavior in `src/context/ThemeContext.jsx`:
- Add new theme options
- Customize initial theme state
- Extend theme functionality

## 📊 Mock Data

The application uses realistic mock data for demonstration:
- **Queries**: Dynamically generated metrics
- **Attacks**: Simulated SQL injection, brute force, and query flooding
- **Logs**: Real-time system events
- **Charts**: Animated data visualization

## 🚀 Advanced Features

### Animations
- **Framer Motion**: Page transitions, component reveals, interactive elements
- **CSS Animations**: Glow effects, pulsing, data flows
- **Smooth Transitions**: Hover effects, button interactions

### Responsive Design
- **Mobile**: Optimized single-column layout
- **Tablet**: Two-column layouts
- **Desktop**: Full multi-column layouts

### Accessibility
- Proper semantic HTML
- ARIA labels on interactive elements
- Keyboard navigation support
- High contrast color schemes

## 🐛 Troubleshooting

### Port 3000 Already in Use
```bash
# Use a different port
PORT=3001 npm start
```

### Dependencies Installation Issues
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules
npm install
```

### Dark Mode Not Working
- Clear browser cache
- Check if `dark` class is on `<html>` element
- Verify Tailwind CSS configuration

### Animations Not Smooth
- Ensure hardware acceleration is enabled
- Check browser performance settings
- Verify Framer Motion is properly installed

## 📝 Component Documentation

### MetricCard
Displays a metric with animated value and trend indicator.

```jsx
<MetricCard
  label="Total Queries"
  value={15234}
  color="blue"
  trend={2.5}
/>
```

### ThreatAlert
Shows animated threat alert with pulsing effects.

```jsx
<ThreatAlert
  attack={attackObject}
  onClose={() => handleClose()}
/>
```

### TerminalLog
Terminal-style log viewer with syntax highlighting.

```jsx
<TerminalLog
  logs={logsArray}
  onClear={() => clearLogs()}
/>
```

## 🔗 Backend Integration

The frontend is ready to connect to your backend API. Update API endpoints in:
- `src/services/` (create this directory)
- Configure fetch/axios calls
- Update context to consume real data

Example integration pattern:
```jsx
// Fetch real data from backend
useEffect(() => {
  fetch('/api/metrics')
    .then(res => res.json())
    .then(data => setMetrics(data))
}, []);
```

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)

## 📄 License

This project is part of the Database Defense Agent system.

## 🤝 Contributing

1. Create feature branches
2. Make your changes
3. Test thoroughly
4. Submit pull requests

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review component documentation
3. Examine similar implementations
4. Contact the development team

---

**Built with ❤️ for Database Security**

import type { TopologyGraphSeed } from './topologyTypes';

/**
 * Raw YAML preset matching `omada-design-system/samples/topology-enterprise-wan.yaml`.
 */
export const ENTERPRISE_HA_TOPOLOGY_YAML = `# Omada Design System v4.3.0 — Enterprise Campus 10G Wi-Fi 7 HA Topology (DEMO)
schemaVersion: 1

meta:
  title: "Enterprise Campus 10G Wi-Fi 7 & VIGI High-Availability Topology (Demo)"
  subtitle: "Declarative YAML topology showcasing Dual-WAN failover, 20G MC-LAG dual-track aggregation, STP-blocked ring protection, Wi-Fi 7 6GHz MLO APs, and WebGL2 bandwidth-tiered particle traffic flows."
  brand: omada
  theme: dark
  layout: horizontal
  iconMode: auto
  traffic:
    enabled: true
    palette: omada-emerald

zones:
  - id: core
    label: "Core & Security Gateway"
  - id: campus-1f
    label: "1F Open Office · Wi-Fi 7"
  - id: surveillance
    label: "VIGI PoE Surveillance & Storage"

nodes:
  - id: isp-fiber
    role: internet
    label: "ISP 10G Dedicated Fiber"
    icon: generic/isp-cloud
    ip: 203.0.113.1
    status: connected
    badges: ["Primary WAN", "10G"]

  - id: isp-backup
    role: internet
    label: "Backup 5G / Broadband"
    icon: generic/isp-cloud
    ip: 198.51.100.1
    status: connected
    badges: ["Failover"]

  - id: gw-core
    role: gateway
    label: "HQ-Core-ER8411"
    model: ER8411
    ip: 10.0.0.1
    zone: core
    status: connected
    badges: ["10G SFP+", "IPS/IDS"]
    notes: "Primary 10G Enterprise VPN Router with Dual-WAN Active/Backup failover."

  - id: ctrl-oc300
    role: controller
    label: "Omada OC300"
    model: OC300
    ip: 10.0.0.10
    zone: core
    status: connected
    badges: ["SDN v6.4"]

  - id: sw-core
    role: core-switch
    label: "Core-Agg-SX3016F"
    model: SX3016F
    ip: 10.0.0.2
    zone: core
    stackCount: 2
    status: connected
    badges: ["2× Stack", "L3 Core"]
    notes: "2-unit 10G Fiber L3 aggregation stack serving campus access switches."

  - id: sw-floor1
    role: poe-switch
    label: "1F-Access-SG3428XMP"
    model: SG3428XMP
    ip: 10.0.10.2
    zone: campus-1f
    poeBudget: "248W / 384W"
    status: connected
    badges: ["PoE++", "10G Uplink"]

  - id: sw-security
    role: poe-switch
    label: "Sec-Access-SG2428P"
    model: SG2428P
    ip: 10.0.20.2
    zone: surveillance
    poeBudget: "162W / 250W"
    status: connected
    badges: ["VLAN 20"]

  - id: ap-lobby
    role: ap
    label: "1F-Atrium-EAP783"
    model: EAP783
    ip: 10.0.10.21
    zone: campus-1f
    status: connected
    badges: ["Wi-Fi 7", "6GHz 320MHz"]

  - id: ap-office
    role: ap
    label: "1F-R&D-EAP773"
    model: EAP773
    ip: 10.0.10.22
    zone: campus-1f
    status: connected
    badges: ["Wi-Fi 7", "10G PoE"]

  - id: ap-plaza
    role: outdoor-ap
    label: "Plaza-EAP775-Out"
    model: EAP775-Outdoor
    ip: 10.0.10.23
    zone: campus-1f
    status: warning
    badges: ["Outdoor", "High Load"]

  - id: clients-corp
    role: client-group
    label: "Corp Wi-Fi 7 Clients"
    icon: client/laptop
    count: 68
    status: connected
    badges: ["68 Active"]

  - id: clients-guest
    role: client-group
    label: "Guest & Mobile Devices"
    icon: client/iphone
    count: 42
    status: connected
    badges: ["42 Active"]

  - id: nvr-main
    role: nvr
    label: "VIGI-NVR4032H"
    model: NVR4032H
    ip: 10.0.20.10
    zone: surveillance
    status: connected
    badges: ["32-Ch 4K"]

  - id: cam-group
    role: camera
    label: "VIGI 4K PoE Cameras"
    model: camera-1
    count: 16
    zone: surveillance
    status: connected
    badges: ["16× IPC"]

  - id: nas-backup
    role: nas
    label: "Offsite Backup NAS"
    icon: generic/nas
    ip: 10.0.20.50
    zone: surveillance
    status: connected
    badges: ["Generic NAS"]

links:
  - from: isp-fiber
    to: gw-core
    fromPort: "PON 10G"
    toPort: "WAN1 SFP+"
    medium: fiber
    speed: "10 Gbps"
    traffic: { rxMbps: 4200, txMbps: 950 }

  - from: isp-backup
    to: gw-core
    fromPort: "5G CPE"
    toPort: "WAN2 2.5G"
    medium: wired
    speed: "2.5 Gbps"
    traffic: { rxMbps: 8, txMbps: 3 }

  - from: gw-core
    to: ctrl-oc300
    fromPort: "Port 8"
    toPort: "ETH1"
    medium: wired
    speed: "1 Gbps"
    vlan: [1]
    traffic: { rxMbps: 18, txMbps: 14 }

  - from: gw-core
    to: sw-core
    fromPort: "SFP+ 1-2"
    toPort: "LAG 1 (1/0/1-2)"
    medium: mclag
    speed: "20 Gbps"
    vlan: [1, 10, 20, 30]
    traffic: { rxMbps: 6400, txMbps: 1920 }

  - from: sw-core
    to: sw-floor1
    fromPort: "SFP+ 5-6"
    toPort: "SFP+ 25-26"
    medium: mclag
    speed: "20 Gbps"
    vlan: [10, 30]
    traffic: { rxMbps: 5300, txMbps: 1480 }

  - from: sw-core
    to: sw-security
    fromPort: "SFP+ 8"
    toPort: "SFP+ 25"
    medium: fiber
    speed: "10 Gbps"
    vlan: [20]
    traffic: { rxMbps: 1280, txMbps: 240 }

  # Redundant ring link between access switches blocked by RSTP (rendered as overlay arc)
  - from: sw-floor1
    to: sw-security
    fromPort: "SFP+ 28"
    toPort: "SFP+ 28"
    medium: stp-blocked
    speed: "10 Gbps"
    vlan: [10, 20]
    traffic: { rxMbps: 0, txMbps: 0, status: blocked }

  - from: sw-floor1
    to: ap-lobby
    fromPort: "Port 1"
    toPort: "10G PoE++"
    medium: wired
    speed: "10 Gbps"
    poe: true
    vlan: [10, 30]
    traffic: { rxMbps: 2150, txMbps: 490 }

  - from: sw-floor1
    to: ap-office
    fromPort: "Port 2"
    toPort: "10G PoE++"
    medium: wired
    speed: "10 Gbps"
    poe: true
    vlan: [10]
    traffic: { rxMbps: 1680, txMbps: 620 }

  - from: sw-floor1
    to: ap-plaza
    fromPort: "Port 3"
    toPort: "2.5G PoE+"
    medium: wired
    speed: "2.5 Gbps"
    poe: true
    vlan: [30]
    traffic: { rxMbps: 1750, txMbps: 340, status: congested }

  - from: ap-lobby
    to: clients-corp
    medium: wireless
    band: "6GHz MLO"
    ssid: "Omada-Corp-7"
    speed: "5.8 Gbps"
    traffic: { rxMbps: 1840, txMbps: 410 }

  - from: ap-office
    to: clients-guest
    medium: wireless
    band: "5GHz"
    ssid: "Omada-Guest"
    speed: "2.4 Gbps"
    traffic: { rxMbps: 640, txMbps: 190 }

  - from: sw-security
    to: nvr-main
    fromPort: "Port 1"
    toPort: "LAN1"
    medium: wired
    speed: "2.5 Gbps"
    vlan: [20]
    traffic: { rxMbps: 480, txMbps: 95 }

  - from: sw-security
    to: cam-group
    fromPort: "Ports 5-20"
    toPort: "PoE+"
    medium: wired
    speed: "1 Gbps"
    poe: true
    vlan: [20]
    traffic: { rxMbps: 620, txMbps: 35 }

  - from: sw-security
    to: nas-backup
    fromPort: "Port 2"
    toPort: "10G NIC"
    medium: fiber
    speed: "10 Gbps"
    vlan: [20]
    traffic: { rxMbps: 890, txMbps: 720 }
`;

/**
 * Typed declarative object seed for Enterprise Campus 10G Wi-Fi 7 HA Topology.
 */
export const ENTERPRISE_HA_TOPOLOGY_SEED: TopologyGraphSeed = {
  schemaVersion: 1,
  meta: {
    title: 'Enterprise Campus 10G Wi-Fi 7 & VIGI High-Availability Topology (Demo)',
    subtitle:
      'Declarative topology showcasing Dual-WAN failover, 20G MC-LAG dual-track aggregation, STP-blocked ring protection, Wi-Fi 7 6GHz MLO APs, and WebGL2 bandwidth-tiered particle traffic flows.',
    brand: 'omada',
    theme: 'dark',
    layout: 'horizontal',
    iconMode: 'auto',
    traffic: {
      enabled: true,
      palette: 'omada-emerald',
    },
  },
  zones: [
    { id: 'core', label: 'Core & Security Gateway' },
    { id: 'campus-1f', label: '1F Open Office · Wi-Fi 7' },
    { id: 'surveillance', label: 'VIGI PoE Surveillance & Storage' },
  ],
  nodes: [
    {
      id: 'isp-fiber',
      role: 'internet',
      label: 'ISP 10G Dedicated Fiber',
      icon: 'generic/isp-cloud',
      ip: '203.0.113.1',
      status: 'connected',
      badges: ['Primary WAN', '10G'],
    },
    {
      id: 'isp-backup',
      role: 'internet',
      label: 'Backup 5G / Broadband',
      icon: 'generic/isp-cloud',
      ip: '198.51.100.1',
      status: 'connected',
      badges: ['Failover'],
    },
    {
      id: 'gw-core',
      role: 'gateway',
      label: 'HQ-Core-ER8411',
      model: 'ER8411',
      ip: '10.0.0.1',
      zone: 'core',
      status: 'connected',
      badges: ['10G SFP+', 'IPS/IDS'],
      notes: 'Primary 10G Enterprise VPN Router with Dual-WAN Active/Backup failover.',
    },
    {
      id: 'ctrl-oc300',
      role: 'controller',
      label: 'Omada OC300',
      model: 'OC300',
      ip: '10.0.0.10',
      zone: 'core',
      status: 'connected',
      badges: ['SDN v6.4'],
    },
    {
      id: 'sw-core',
      role: 'core-switch',
      label: 'Core-Agg-SX3016F',
      model: 'SX3016F',
      ip: '10.0.0.2',
      zone: 'core',
      stackCount: 2,
      status: 'connected',
      badges: ['2× Stack', 'L3 Core'],
      notes: '2-unit 10G Fiber L3 aggregation stack serving campus access switches.',
    },
    {
      id: 'sw-floor1',
      role: 'poe-switch',
      label: '1F-Access-SG3428XMP',
      model: 'SG3428XMP',
      ip: '10.0.10.2',
      zone: 'campus-1f',
      poeBudget: '248W / 384W',
      status: 'connected',
      badges: ['PoE++', '10G Uplink'],
    },
    {
      id: 'sw-security',
      role: 'poe-switch',
      label: 'Sec-Access-SG2428P',
      model: 'SG2428P',
      ip: '10.0.20.2',
      zone: 'surveillance',
      poeBudget: '162W / 250W',
      status: 'connected',
      badges: ['VLAN 20'],
    },
    {
      id: 'ap-lobby',
      role: 'ap',
      label: '1F-Atrium-EAP783',
      model: 'EAP783',
      ip: '10.0.10.21',
      zone: 'campus-1f',
      status: 'connected',
      badges: ['Wi-Fi 7', '6GHz 320MHz'],
    },
    {
      id: 'ap-office',
      role: 'ap',
      label: '1F-R&D-EAP773',
      model: 'EAP773',
      ip: '10.0.10.22',
      zone: 'campus-1f',
      status: 'connected',
      badges: ['Wi-Fi 7', '10G PoE'],
    },
    {
      id: 'ap-plaza',
      role: 'outdoor-ap',
      label: 'Plaza-EAP775-Out',
      model: 'EAP775-Outdoor',
      ip: '10.0.10.23',
      zone: 'campus-1f',
      status: 'warning',
      badges: ['Outdoor', 'High Load'],
    },
    {
      id: 'clients-corp',
      role: 'client-group',
      label: 'Corp Wi-Fi 7 Clients',
      icon: 'client/laptop',
      count: 68,
      status: 'connected',
      badges: ['68 Active'],
    },
    {
      id: 'clients-guest',
      role: 'client-group',
      label: 'Guest & Mobile Devices',
      icon: 'client/iphone',
      count: 42,
      status: 'connected',
      badges: ['42 Active'],
    },
    {
      id: 'nvr-main',
      role: 'nvr',
      label: 'VIGI-NVR4032H',
      model: 'NVR4032H',
      ip: '10.0.20.10',
      zone: 'surveillance',
      status: 'connected',
      badges: ['32-Ch 4K'],
    },
    {
      id: 'cam-group',
      role: 'camera',
      label: 'VIGI 4K PoE Cameras',
      model: 'camera-1',
      count: 16,
      zone: 'surveillance',
      status: 'connected',
      badges: ['16× IPC'],
    },
    {
      id: 'nas-backup',
      role: 'nas',
      label: 'Offsite Backup NAS',
      icon: 'generic/nas',
      ip: '10.0.20.50',
      zone: 'surveillance',
      status: 'connected',
      badges: ['Generic NAS'],
    },
  ],
  links: [
    {
      from: 'isp-fiber',
      to: 'gw-core',
      fromPort: 'PON 10G',
      toPort: 'WAN1 SFP+',
      medium: 'fiber',
      speed: '10 Gbps',
      traffic: { rxMbps: 4200, txMbps: 950 },
    },
    {
      from: 'isp-backup',
      to: 'gw-core',
      fromPort: '5G CPE',
      toPort: 'WAN2 2.5G',
      medium: 'wired',
      speed: '2.5 Gbps',
      traffic: { rxMbps: 8, txMbps: 3 },
    },
    {
      from: 'gw-core',
      to: 'ctrl-oc300',
      fromPort: 'Port 8',
      toPort: 'ETH1',
      medium: 'wired',
      speed: '1 Gbps',
      vlan: [1],
      traffic: { rxMbps: 18, txMbps: 14 },
    },
    {
      from: 'gw-core',
      to: 'sw-core',
      fromPort: 'SFP+ 1-2',
      toPort: 'LAG 1 (1/0/1-2)',
      medium: 'mclag',
      speed: '20 Gbps',
      vlan: [1, 10, 20, 30],
      traffic: { rxMbps: 6400, txMbps: 1920 },
    },
    {
      from: 'sw-core',
      to: 'sw-floor1',
      fromPort: 'SFP+ 5-6',
      toPort: 'SFP+ 25-26',
      medium: 'mclag',
      speed: '20 Gbps',
      vlan: [10, 30],
      traffic: { rxMbps: 5300, txMbps: 1480 },
    },
    {
      from: 'sw-core',
      to: 'sw-security',
      fromPort: 'SFP+ 8',
      toPort: 'SFP+ 25',
      medium: 'fiber',
      speed: '10 Gbps',
      vlan: [20],
      traffic: { rxMbps: 1280, txMbps: 240 },
    },
    {
      from: 'sw-floor1',
      to: 'sw-security',
      fromPort: 'SFP+ 28',
      toPort: 'SFP+ 28',
      medium: 'stp-blocked',
      speed: '10 Gbps',
      vlan: [10, 20],
      traffic: { rxMbps: 0, txMbps: 0, status: 'blocked' },
    },
    {
      from: 'sw-floor1',
      to: 'ap-lobby',
      fromPort: 'Port 1',
      toPort: '10G PoE++',
      medium: 'wired',
      speed: '10 Gbps',
      poe: true,
      vlan: [10, 30],
      traffic: { rxMbps: 2150, txMbps: 490 },
    },
    {
      from: 'sw-floor1',
      to: 'ap-office',
      fromPort: 'Port 2',
      toPort: '10G PoE++',
      medium: 'wired',
      speed: '10 Gbps',
      poe: true,
      vlan: [10],
      traffic: { rxMbps: 1680, txMbps: 620 },
    },
    {
      from: 'sw-floor1',
      to: 'ap-plaza',
      fromPort: 'Port 3',
      toPort: '2.5G PoE+',
      medium: 'wired',
      speed: '2.5 Gbps',
      poe: true,
      vlan: [30],
      traffic: { rxMbps: 1750, txMbps: 340, status: 'congested' },
    },
    {
      from: 'ap-lobby',
      to: 'clients-corp',
      medium: 'wireless',
      band: '6GHz MLO',
      ssid: 'Omada-Corp-7',
      speed: '5.8 Gbps',
      traffic: { rxMbps: 1840, txMbps: 410 },
    },
    {
      from: 'ap-office',
      to: 'clients-guest',
      medium: 'wireless',
      band: '5GHz',
      ssid: 'Omada-Guest',
      speed: '2.4 Gbps',
      traffic: { rxMbps: 640, txMbps: 190 },
    },
    {
      from: 'sw-security',
      to: 'nvr-main',
      fromPort: 'Port 1',
      toPort: 'LAN1',
      medium: 'wired',
      speed: '2.5 Gbps',
      vlan: [20],
      traffic: { rxMbps: 480, txMbps: 95 },
    },
    {
      from: 'sw-security',
      to: 'cam-group',
      fromPort: 'Ports 5-20',
      toPort: 'PoE+',
      medium: 'wired',
      speed: '1 Gbps',
      poe: true,
      vlan: [20],
      traffic: { rxMbps: 620, txMbps: 35 },
    },
    {
      from: 'sw-security',
      to: 'nas-backup',
      fromPort: 'Port 2',
      toPort: '10G NIC',
      medium: 'fiber',
      speed: '10 Gbps',
      vlan: [20],
      traffic: { rxMbps: 890, txMbps: 720 },
    },
  ],
};

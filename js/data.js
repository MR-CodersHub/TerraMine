/* ==========================================================================
   TERRAMINE — STRUCTURED GEOLOGICAL & INDUSTRIAL DATASETS (ES6)
   ========================================================================== */

(function (global) {
  'use strict';

  const STRATA_LAYERS = [
    {
      id: 'overburden',
      depth: '0m — -140m',
      title: 'Alluvial Regolith & Surface Cap',
      lithology: 'Weathered basaltic sediment, silica gravel, oxidized iron cap',
      velocity: '2,450 m/s P-Wave',
      method: 'Satellite Hyperspectral & Shallow RC Drilling',
      mineral: 'Trace Silica Quartz & Oxidized Copper',
      color: '#B7DDE9',
      image: 'assets/images/strata-overburden.jpg',
      alt: 'Exposed alluvial surface regolith and pale silica gravel cap strata',
      summary: 'Topmost weathered geological horizon scanned via drone LiDAR and multispectral reflectance before structural topsoil banking for future restoration.'
    },
    {
      id: 'gossan',
      depth: '-140m — -480m',
      title: 'Oxidized Gossan & Supergene Zone',
      lithology: 'Ferruginous breccia, hydrated copper carbonates, quartz veins',
      velocity: '4,120 m/s P-Wave',
      method: 'Precision Terraced Excavation & Bio-Leach Assessment',
      mineral: 'Enriched Bornite, Malachite & Secondary Copper',
      color: '#C86D44',
      image: 'assets/images/strata-gossan.jpg',
      alt: 'Oxidized ferruginous rust-amber gossan zone with copper malachite veins',
      summary: 'Supergene enrichment belt created by ancient hydrological percolation, concentrating high-solubility copper and gold complexes near fault fractures.'
    },
    {
      id: 'basalt',
      depth: '-480m — -1,120m',
      title: 'Columnar Volcanic Basalt Shield',
      lithology: 'Dense tholeiitic basalt, fractured granite pegmatite dikes',
      velocity: '5,890 m/s P-Wave',
      method: 'Muon Tomography & Automated Jumbo Tunneling',
      mineral: 'Spodumene Lithium Pegmatites & Glacial Quartz',
      color: '#8DA3B5',
      image: 'assets/images/strata-basalt.jpg',
      alt: 'Dense hexagonal columnar volcanic basalt shield cut by lithium pegmatite dike',
      summary: 'High-strength crystalline basalt shield acting as both an acoustic barrier and host rock to late-stage lithium-caesium-tantalum pegmatite intrusions.'
    },
    {
      id: 'sulfide',
      depth: '-1,120m — -1,840m',
      title: 'Primary Hydrothermal Sulfide Horizon',
      lithology: 'Silicified porphyry, chalcopyrite-pyrite stockwork veins',
      velocity: '6,420 m/s P-Wave',
      method: 'Electric Autonomous LHD Fleet & Paste Backfill Stoping',
      mineral: 'High-Grade Native Gold, Chalcopyrite & Cobaltite',
      color: '#E5A93C',
      image: 'assets/images/strata-sulfide.jpg',
      alt: 'Deep subterranean silicified porphyry rock face rich with chalcopyrite and pyrite sulfide veins',
      summary: 'TerraMine primary economic orebody formed under extreme hydrothermal pressure, accessed via twin decline shafts and micro-seismic precision blasting.'
    },
    {
      id: 'ultradeep',
      depth: '-1,840m — -2,450m',
      title: 'Ultramafic Deep Mantle Intrusion',
      lithology: 'Peridotite, komatiite flows, massive sulfide lenses',
      velocity: '7,150 m/s P-Wave',
      method: 'Cryogenic Borehole Cooling & Tele-Remote Extraction',
      mineral: 'Pentlandite Nickel, Platinum Group Metals & Bastnäsite',
      color: '#FFD166',
      image: 'assets/images/strata-ultradeep.jpg',
      alt: 'Ultra-deep komatiite and peridotite mantle bedrock with pentlandite massive sulfide lenses',
      summary: 'Deep magmatic sulfide corridor surveyed using borehole gravimetry and fiber-optic distributed acoustic sensing for zero-entry autonomous recovery.'
    }
  ];

  const MINERALS_CATALOG = [
    {
      id: 'native-gold',
      name: 'Native Auric Quartz Matrix',
      formula: 'Au (in SiO₂)',
      category: 'precious',
      categoryLabel: 'Precious Metals',
      mohs: '2.5 — 3.0',
      density: '19.32 g/cm³',
      melting: '1,064 °C',
      crystalSystem: 'Isometric / Octahedral',
      shapeKey: 'cube',
      accent: '#E5A93C',
      depositDepth: '-1,420m Hydrothermal Vein',
      image: 'https://images.pexels.com/photos/9541540/pexels-photo-9541540.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'Aerospace avionics contacts, high-reliability semiconductor bonding, sovereign bullion reserves, infrared thermal shielding.',
      summary: 'Crystalline hydrothermal gold filaments intergrown within fractured dark vein quartz from deep porphyry stockworks.'
    },
    {
      id: 'bornite-copper',
      name: 'Iridescent Bornite Copper Ore',
      formula: 'Cu₅FeS₄',
      category: 'industrial',
      categoryLabel: 'Industrial Base Metals',
      mohs: '3.0 — 3.2',
      density: '5.08 g/cm³',
      melting: '980 °C',
      crystalSystem: 'Orthorhombic',
      shapeKey: 'octahedron',
      accent: '#C86D44',
      depositDepth: '-640m Supergene Horizon',
      image: 'https://images.pexels.com/photos/34522415/pexels-photo-34522415.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'High-voltage submarine HVDC transmission, EV stator windings, offshore wind generators, thermal heat exchangers.',
      summary: 'High-tenor sulfide copper ore displaying violet-copper iridescence and 63.3% theoretical metallic copper mass fraction.'
    },
    {
      id: 'cobaltite-prism',
      name: 'Cobaltite Sulfarsenide',
      formula: 'CoAsS',
      category: 'battery',
      categoryLabel: 'Battery & EV Minerals',
      mohs: '5.5',
      density: '6.33 g/cm³',
      melting: '1,495 °C',
      crystalSystem: 'Isometric / Pyritohedral',
      shapeKey: 'octahedron',
      accent: '#B7DDE9',
      depositDepth: '-1,580m Metamorphic Belt',
      image: 'https://images.pexels.com/photos/56030/pyrite-pyrites-mineral-sulfide-56030.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'High-energy-density NMC/NCA cathode chemistry, single-crystal jet turbine superalloys, industrial diamond tooling.',
      summary: 'Silver-rose metallic cobaltite crystals harvested with full blockchain batch provenance and zero artisanal sourcing.'
    },
    {
      id: 'bastnasite-ree',
      name: 'Bastnäsite Rare Earth Ore',
      formula: '(Ce,La)(CO₃)F',
      category: 'rare-earth',
      categoryLabel: 'Rare Earth Elements',
      mohs: '4.0 — 4.5',
      density: '4.95 g/cm³',
      melting: '1,410 °C',
      crystalSystem: 'Hexagonal',
      shapeKey: 'hexprism',
      accent: '#E5A93C',
      depositDepth: '-980m Carbonatite Pipe',
      image: 'https://images.pexels.com/photos/13513581/pexels-photo-13513581.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'NdFeB permanent magnets for wind turbines & robotics, fiber-optic laser dopants, solid-oxide fuel cell catalysts.',
      summary: 'Primary fluorocarbonate host mineral enriched in neodymium, praseodymium, and cerium within carbonatite intrusions.'
    },
    {
      id: 'smoky-quartz',
      name: 'Glacial & Smoky Quartz',
      formula: 'SiO₂ (High-Purity)',
      category: 'silicates',
      categoryLabel: 'Silicates & Quartz',
      mohs: '7.0',
      density: '2.65 g/cm³',
      melting: '1,713 °C',
      crystalSystem: 'Trigonal / Hexagonal Prism',
      shapeKey: 'hexprism',
      accent: '#B7DDE9',
      depositDepth: '-520m Alpine Pegmatite',
      image: 'https://images.pexels.com/photos/6757417/pexels-photo-6757417.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: '99.999% pure silicon wafer crucibles, piezoelectric precision oscillators, UV photolithography optics.',
      summary: 'Ultra-low-boron alpha-quartz crystal pockets naturally irradiated inside stable granitic shear cavities.'
    },
    {
      id: 'cassiterite-tin',
      name: 'Cassiterite & Magnetite Ore',
      formula: 'SnO₂ / Fe₃O₄',
      category: 'industrial',
      categoryLabel: 'Industrial Base Metals',
      mohs: '6.0 — 7.0',
      density: '6.98 g/cm³',
      melting: '1,630 °C',
      crystalSystem: 'Tetragonal',
      shapeKey: 'cube',
      accent: '#C86D44',
      depositDepth: '-810m Greisen Vein',
      image: 'https://images.pexels.com/photos/6801450/pexels-photo-6801450.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'Lead-free microelectronics solder, transparent indium-tin-oxide displays, green hydrogen electrolyzer anodes.',
      summary: 'Dense adamantine tin dioxide clusters intergrown with magnetic iron oxides from late-magmatic greisen zones.'
    },
    {
      id: 'lepidolite-li',
      name: 'Lepidolite Pegmatite Ore',
      formula: 'K(Li,Al)₃(Si,Al)₄O₁₀',
      category: 'battery',
      categoryLabel: 'Battery & EV Minerals',
      mohs: '2.5 — 3.0',
      density: '2.84 g/cm³',
      melting: '1,280 °C',
      crystalSystem: 'Monoclinic',
      shapeKey: 'hexprism',
      accent: '#C7A2E8',
      depositDepth: '-710m Pegmatite Swarm',
      image: 'https://images.unsplash.com/photo-1780619692616-8a2c79faeb6c?auto=format&fit=crop&w=1000&q=80',
      uses: 'Battery-grade lithium hydroxide conversion, solid-state ceramic electrolytes, zero-expansion telescope mirror glass.',
      summary: 'Lithium-rubidium phyllosilicate books concentrated inside complex zoned granite pegmatite swarms.'
    },
    {
      id: 'pentlandite-ni',
      name: 'Pentlandite Nickel Sulfide',
      formula: '(Fe,Ni)₉S₈',
      category: 'battery',
      categoryLabel: 'Battery & EV Minerals',
      mohs: '3.5 — 4.0',
      density: '4.80 g/cm³',
      melting: '1,455 °C',
      crystalSystem: 'Isometric',
      shapeKey: 'cube',
      accent: '#FFD166',
      depositDepth: '-2,150m Ultramafic Horizon',
      image: 'https://images.pexels.com/photos/4040567/pexels-photo-4040567.jpeg?auto=compress&cs=tinysrgb&w=1000',
      uses: 'Class-1 battery nickel sulfate, Inconel cryogenic alloy plates, green hydrogen alkaline electrolyzers.',
      summary: 'Bronze-metallic Class-1 sulfide ore yielding dramatically lower carbon intensity than tropical laterite refining.'
    }
  ];

  const EXPLORATION_PROJECTS = [
    {
      id: 'atacama',
      name: 'Atacama Basalt & Lithium Basin',
      region: 'Northern Chile',
      coords: '23.86° S, 68.18° W',
      status: 'drilling',
      statusLabel: 'Active Drilling',
      target: 'Lithium Pegmatite & Copper Porphyry',
      depth: '1,650m Core Program',
      grade: '1.84% Li₂O / 1.42% Cu',
      method: 'Muon 3D + Diamond Core',
      rigs: '4 Electric Wireline Rigs',
      resourceEst: '42.5 Mt Core Envelope',
      watershed: '100% Brine Reinjection',
      milestone: 'JORC Phase-2 Resource Upgrade Scheduled Q4 2026',
      cx: 292,
      cy: 266,
      summary: 'Deep diamond-core campaign probing buried porphyry dikes beneath salt-crusted volcanic ignimbrites with closed-loop brine reinjection.'
    },
    {
      id: 'pilbara',
      name: 'Pilbara Craton Gold & Iron Belt',
      region: 'Western Australia',
      coords: '22.30° S, 118.42° E',
      status: 'lidar',
      statusLabel: 'LiDAR Mapping',
      target: 'Auric Quartz & Banded Ironstone',
      depth: '940m Seismic Array',
      grade: '9.4 g/t Au Intercepts',
      method: 'VTOL LiDAR + Passive Seismic',
      rigs: '3 Hyperspectral VTOL Units',
      resourceEst: '28.0 Mt Shear Target',
      watershed: 'Zero Trench Disturbance',
      milestone: '420-Band Fault Inversion Completed Across 1,400 km²',
      cx: 694,
      cy: 264,
      summary: 'Autonomous drone hyperspectral and passive seismic tomography delineating Archean shear-hosted gold zones across 1,400 km².'
    },
    {
      id: 'sudbury',
      name: 'Canadian Shield Sulfide Rift',
      region: 'Ontario, Canada',
      coords: '46.52° N, 81.14° W',
      status: 'drilling',
      statusLabel: 'Active Drilling',
      target: 'Pentlandite Nickel & Cobaltite',
      depth: '2,280m Deep Borehole',
      grade: '3.15% NiEq Combined',
      method: 'Borehole Radar + Muon',
      rigs: '5 Autonomous Hydraulic Rigs',
      resourceEst: '64.2 Mt Deep Sulfide Lens',
      watershed: 'Closed Mud Tank Loop',
      milestone: 'High-Tenor Footwall Sulfide Intercept Verified at -2,150m',
      cx: 256,
      cy: 122,
      summary: 'Ultra-deep muon tomography and directional borehole radar verifying high-tenor magmatic sulfide lenses below ancient impact strata.'
    },
    {
      id: 'nordic',
      name: 'Fennoscandian REE & Quartz Corridor',
      region: 'Northern Sweden',
      coords: '67.85° N, 20.22° E',
      status: 'assay',
      statusLabel: 'Core Assay',
      target: 'Bastnäsite REE & Alpha Quartz',
      depth: '1,180m Frozen Core Lab',
      grade: '4.6% TREO Concentrate',
      method: 'Cryo-Coring + ICP-MS Bench',
      rigs: 'Hydro-Powered Core Crews',
      resourceEst: '19.8 Mt Carbonatite Pipe',
      watershed: 'Arctic Melt Protection',
      milestone: 'EU Critical Raw Material Traceability Dossier Certified',
      cx: 478,
      cy: 76,
      summary: 'Hydro-powered arctic exploration corridor producing European critical rare earths and ultra-pure photovoltaic silicon feedstock.'
    },
    {
      id: 'katanga',
      name: 'Rift Valley Bornite Complex',
      region: 'Southern Africa',
      coords: '10.68° S, 26.18° E',
      status: 'assay',
      statusLabel: 'Core Assay',
      target: 'Bornite Copper & Cobalt Sulfides',
      depth: '1,340m Structural Log',
      grade: '4.85% Cu / 0.62% Co',
      method: 'SQUID Mag + AI Inversion',
      rigs: '3 Regional Assay Teams',
      resourceEst: '37.4 Mt Stratiform Belt',
      watershed: 'Community Spring Shield',
      milestone: 'NI 43-101 Independent Blank-Duplicate QA/QC Sign-Off Passed',
      cx: 492,
      cy: 224,
      summary: 'Stratiform sediment-hosted copper-cobalt survey paired with AI 3D orebody inversion and full community watershed protection.'
    }
  ];

  const EQUIPMENT_SPECS = [
    {
      code: 'TM-JUMBO-X9',
      name: 'Aurelia X9 Twin-Boom Autonomous Jumbo',
      category: 'Drilling Rig',
      power: 'Zero-Emission 420 kWh Solid-State Battery',
      capacity: '4.8m × 4.8m Drift Face / 0.02° Laser Alignment',
      autonomy: 'Level-4 Tele-Remote & Edge LiDAR',
      depth: 'Down to -2,400m'
    },
    {
      code: 'TM-LHD-E18',
      name: 'BasaltRunner E18 Underground Loader',
      category: 'Underground LHD',
      power: 'Tethered-Free Swap Battery + Regen Braking',
      capacity: '18.5 Metric Ton Bucket Payload',
      autonomy: 'Full Autonomous Haul Loop',
      depth: 'Down to -2,400m'
    },
    {
      code: 'TM-HAUL-350',
      name: 'Titan-E 350 Hydrogen-Electric Haul Truck',
      category: 'Material Haulage',
      power: '3.2 MW Hybrid Fuel-Cell + Trolley Assist',
      capacity: '340 Metric Ton Dump Body',
      autonomy: 'V2X Mesh Fleet Platooning',
      depth: 'Surface & Ramp Declines'
    },
    {
      code: 'TM-SAG-12',
      name: 'Vulcan-12 Gearless SAG Mill & HPGR',
      category: 'Comminution Plant',
      power: '24 MW Direct-Drive Variable Synchronous',
      capacity: '4,200 Tons / Hour Throughput',
      autonomy: 'AI Acoustic Charge Optimization',
      depth: 'Primary Processing Mill'
    },
    {
      code: 'TM-EX-800',
      name: 'Obsidian-800 Electric Rope & Hydraulic Shovel',
      category: 'Excavator',
      power: '11 kV Trailing Grid / Renewable Microgrid',
      capacity: '46 m³ Wear-Alloy Dipper',
      autonomy: 'Real-Time Ore Grade Spectroscopy',
      depth: 'Terraced Quarry Benches'
    }
  ];

  const ABOUT_MILESTONES = [
    {
      year: '1998',
      short: 'Basalt Coring',
      phase: 'ERA I // BOREHOLE GEOPHYSICS',
      title: 'Deep Borehole Discovery in Archean Basalt',
      metric: '-1,150m',
      metricLabel: 'First Deep Core Intercept',
      img: 'https://images.unsplash.com/photo-1770411034477-8bc35e9259d9?auto=format&fit=crop&w=1400&q=85',
      desc: 'Founded by structural geologists in Zurich and Perth, TerraMine pioneered ultra-deep directional diamond coring across fractured columnar basalt cratons.'
    },
    {
      year: '2006',
      short: 'Closed Hydrology',
      phase: 'ERA II // ZERO-CYANIDE PROCESSING',
      title: 'Closed-Loop Water & Zero-Cyanide Plant',
      metric: '88%',
      metricLabel: 'Early Water Recovery',
      img: 'https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=1400&q=85',
      desc: 'Commissioned our first closed-loop dry-stack filtration circuit and glycine-assisted bio-leaching plant, eliminating open wet tailings dams.'
    },
    {
      year: '2014',
      short: 'Aerial Tomography',
      phase: 'ERA III // MUON & LIDAR SURVEY',
      title: '3D Muon Tomography & Aerial Terrain Mapping',
      metric: '0.4m',
      metricLabel: 'Subsurface Voxel Resolution',
      img: 'https://images.unsplash.com/photo-1697207457766-599f094d55e6?auto=format&fit=crop&w=1400&q=85',
      desc: 'Combined cosmic-ray muon density imaging with aerial topographic LiDAR, shrinking exploratory surface disturbance footprints by 64%.'
    },
    {
      year: '2020',
      short: 'Subterranean Drift',
      phase: 'ERA IV // ELECTRIC HAULAGE',
      title: 'Zero-Emission Electric Subterranean Drift',
      metric: '100%',
      metricLabel: 'Diesel-Free Underground Fleet',
      img: 'https://images.unsplash.com/photo-1544531697-0f624508b0d4?auto=format&fit=crop&w=1400&q=85',
      desc: 'Transitioned primary deep-bedrock extraction drifts to battery-electric LHD loaders and autonomous jumbos with ventilated smart air control.'
    },
    {
      year: '2026',
      short: 'Bio-Reclamation',
      phase: 'ERA V // PLANETARY RESTORATION',
      title: 'Planetary Critical Minerals & Bio-Reclamation',
      metric: '94.6%',
      metricLabel: 'Water Recycled Across Sites',
      img: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
      desc: 'Operating low-carbon critical mineral corridors paired with alpine conifer watershed restoration for EV battery and grid supply chains.'
    }
  ];

  global.TerraMineData = {
    STRATA_LAYERS,
    MINERALS_CATALOG,
    EXPLORATION_PROJECTS,
    EQUIPMENT_SPECS,
    ABOUT_MILESTONES
  };
})(window);

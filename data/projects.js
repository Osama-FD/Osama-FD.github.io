/*
 * Single source of truth for every project on the site.
 * index.html (grid + filters) and project.html?slug=<slug> both render from this file.
 *
 * Entry shape:
 *   slug         unique kebab-case id, also the media folder name
 *   title        short English title
 *   category     one key of CATEGORIES
 *   alsoIn       (optional) extra CATEGORIES keys the project is also listed under
 *   date         "YYYY-MM" or "" when unknown
 *   featured     true / false
 *   summary      one line for the card
 *   description  array of paragraphs for the detail page
 *   tags         tech used
 *   cover        image for the card ("" = use the first video frame)
 *   gallery      images, in display order
 *   videos       video files, in display order
 *   poster       (optional) still frame shown on the first video before it plays,
 *                or a list with one frame per video, in the same order as `videos`
 *   badge        (optional) short highlight shown on the card, e.g. "Lecturer"
 *   features     (optional) ["Label: detail", ...] bullet list under the description
 *   links        { github, demo, youtube }
 *
 * Migrated from the old hand-written pages (pcb.html, embedded.html, ...), with typos fixed.
 */

window.CATEGORIES = {
  pcb: {
    label: "PCB Design",
    description: "Multilayer boards in Altium, Proteus and Eagle, including custom outlines taken from SolidWorks models.",
    cover: "images/categories/pcb.jpg"
  },
  embedded: {
    label: "Embedded & IoT",
    description: "Firmware and connected devices on ESP32 and Arduino, from sensors and motors to phone apps.",
    cover: "images/projects/nrf-rc-car/02.jpg"
  },
  hardware: {
    label: "Hardware",
    description: "Circuits built from timers, logic and relays, often simpler and cheaper than a microcontroller.",
    cover: "images/projects/house-bell/02.jpg"
  },
  solidworks: {
    label: "SolidWorks",
    description: "2D and 3D parts in SolidWorks for 3D printing and laser CNC cutting.",
    cover: "images/categories/solidworks.jpg"
  },
  achievements: {
    label: "Achievements & Experience",
    description: "Over the years of study, I took courses, participated in competitions, gave courses, and made some scientific visits.",
    cover: "images/categories/achievements.jpg"
  }
};

window.PROJECTS = [
  /* ---------- New projects (newest first) ---------- */
  {
    slug: "internet-controlled-rc-car",
    title: "Internet-Controlled RC Car with Live Video & Two-Way Audio",
    category: "embedded",
    date: "2026-11",
    featured: true,
    summary: "A remote-controlled car drivable from anywhere in the world, successfully tested across international borders.",
    description: [
      "An end-to-end remote driving system built around an ESP32-S3. A control app streams live video and two-way audio from the car while sending real-time driving commands over the internet, letting an operator in one country drive a vehicle in another with no local network between them.",
      "The car's microcontroller handles a DC drive motor, an MG996R steering servo, and two stepper motors for camera pan/tilt. Commands travel from the remote app, through a self-hosted relay server, to an on-board Android phone, which bridges them to the ESP32-S3 over a wired USB link."
    ],
    features: [
      "Custom binary protocol: 6-byte packets over native USB CDC with XOR checksum validation and a 500 ms failsafe that halts all motors if the link drops.",
      "Motor control firmware: PWM speed control via an MC33886 H-bridge, proportional servo steering, and non-blocking stepper sequencing for camera aiming, all running concurrently.",
      "Patched USB-serial layer: registered the ESP32-S3's native CDC vendor/product ID (0x303A / 0x1001) in the Android USB-serial driver table, which the library didn't support out of the box.",
      "Self-hosted relay infrastructure: Node.js WebSocket server on an Ubuntu VPS behind Nginx with SSL, handling both command relay and WebRTC signaling.",
      "Real-time media: peer-to-peer WebRTC carrying live camera video and bidirectional voice between operator and vehicle.",
      "Analog steering UI: a rotary on-screen steering wheel with proportional servo mapping and spring-back to center, plus press-and-hold throttle and camera controls with simultaneous multi-touch."
    ],
    tags: ["ESP32-S3", "C++ / Arduino (PlatformIO)", "React Native", "Expo Dev Client", "WebRTC", "Node.js", "WebSocket", "Nginx", "Android USB Serial (CDC)"],
    cover: "images/projects/internet-controlled-rc-car/01.jpg",
    gallery: [
      "images/projects/internet-controlled-rc-car/01.jpg",
      "images/projects/internet-controlled-rc-car/02.jpg",
      "images/projects/internet-controlled-rc-car/03.jpg",
      "images/projects/internet-controlled-rc-car/04.jpg"
    ],
    videos: ["videos/internet-controlled-rc-car/drive-test.mp4"],
    poster: "images/projects/internet-controlled-rc-car/poster.jpg",
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "smart-desk-remote-home-automation",
    title: "Smart Desk – Remote Home Automation",
    category: "embedded",
    alsoIn: ["pcb"],
    date: "2026-09",
    featured: false,
    summary: "Work in progress: ESP32-S3 and MQTT on a home server to control my desk lights, RGB strip, 3D printer and PC remotely.",
    description: [
      "The goal is to control my desk setup from anywhere: the desk lights through relays, an RGB strip through MOSFET PWM, my 3D printer through OctoPrint, USB cameras that turn on only when needed, and my PC through Wake-on-LAN.",
      "Instead of buying a Raspberry Pi, I turned an old Lenovo laptop into a 24/7 home server. It runs Ubuntu Server 24.04, is managed over SSH only, and hosts the Mosquitto MQTT broker and OctoPrint.",
      "The ESP32-S3 firmware lets me add new GPIO devices (a relay, an RGB strip, a motor) from the Flutter app. Their settings are stored in NVS, so a new device doesn't need a reflash.",
      "I'm building it local-first. Everything was tested on a breadboard on my home network, and the next step is moving the broker to the cloud. The custom PCB in the images comes last.",
      "Lesson learned: the ESP32 kept resetting from brownouts whenever Wi-Fi turned on, so I added a bulk capacitor on its supply."
    ],
    tags: ["ESP32-S3", "MQTT", "Mosquitto", "Ubuntu Server", "OctoPrint", "Flutter", "IoT"],
    cover: "images/projects/smart-desk-remote-home-automation/01.jpg",
    gallery: [
      "images/projects/smart-desk-remote-home-automation/01.jpg",
      "images/projects/smart-desk-remote-home-automation/02.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "led-matrix-12x12",
    title: "12×12 RGB LED Matrix Display",
    category: "embedded",
    alsoIn: ["solidworks"],
    date: "2026-07",
    featured: true,
    summary: "A desk-sized 12×12 RGB pixel display on an ESP32, controlled over Wi-Fi from my Flutter app for Android and Windows.",
    description: [
      "A programmable pixel screen for the desk: 144 individually addressable WS2812B LEDs driven by an ESP32, in a custom 3D-printed frame with a black pixel grid and a white diffuser for clean, square pixels.",
      "I control it over Wi-Fi from a cross-platform Flutter app for Android and Windows. It also has a standalone mode, so the panel keeps running with the phone off."
    ],
    features: [
      "Pixel art: draw on the 12×12 grid by hand in the app.",
      "Scrolling text: messages that scroll in any direction.",
      "Clock: shows the time on the panel.",
      "Effects gallery: a set of animated effects to play on the panel.",
      "Images and GIFs: turned into looping pixel animations.",
      "Standalone mode: effects, text and the clock run directly on the ESP32 with its own NTP time, so nothing else needs to stay on.",
      "Streaming protocol: a custom WebSocket protocol between the Flutter app and the ESP32 + FastLED firmware.",
      "Enclosure: designed in SolidWorks and 3D-printed, with the pixel grid and diffuser as separate parts."
    ],
    tags: ["ESP32", "FastLED", "WS2812B", "WebSocket", "Flutter", "Android", "Windows", "SolidWorks", "3D Printing"],
    cover: "images/projects/led-matrix-12x12/01.jpg",
    gallery: [
      "images/projects/led-matrix-12x12/01.jpg",
      "images/projects/led-matrix-12x12/02.jpg",
      "images/projects/led-matrix-12x12/03.jpg"
    ],
    videos: [
      "videos/led-matrix-12x12/app-control.mp4",
      "videos/led-matrix-12x12/build.mp4"
    ],
    poster: [
      "images/projects/led-matrix-12x12/poster-1.jpg",
      "images/projects/led-matrix-12x12/poster-2.jpg"
    ],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "battery-spot-welder",
    title: "Battery Spot Welder with Custom 555 Timer PCB",
    category: "hardware",
    alsoIn: ["pcb"],
    date: "2025",
    featured: false,
    summary: "A spot welder for battery tabs, built from a microwave oven transformer, with a custom NE555 timer PCB to control the weld pulse.",
    description: [
      "A spot welder for joining nickel strips to battery cells, built around a repurposed microwave oven transformer. The secondary was rewound for high current at low voltage, and the weld pulse is switched by a custom timer board I designed.",
      "Instead of a microcontroller, the board uses an NE555 timer in monostable mode to keep the cost low. Two potentiometers (100k and 10k) set the pulse length, giving coarse and fine adjustment of the weld time."
    ],
    features: [
      "NE555 monostable timer: sets the weld pulse length with no firmware, at a lower cost than a microcontroller.",
      "Coarse and fine time control: 100k and 10k potentiometers in the timing network.",
      "Relay output stage: a 2N2222 transistor drives a 5 V relay (Songle SRD-05VDC-SL-C) with a flyback diode, and NO/NC screw terminals.",
      "Custom 2-layer PCB: DC barrel-jack input, on/off switch, mounting holes and clear silkscreen labels."
    ],
    tags: ["NE555", "2N2222", "Relay", "PCB Design", "Power Electronics", "Microwave Oven Transformer"],
    cover: "images/projects/battery-spot-welder/01.jpg",
    gallery: [
      "images/projects/battery-spot-welder/01.jpg",
      "images/projects/battery-spot-welder/02.jpg",
      "images/projects/battery-spot-welder/03.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },

  /* ---------- PCB (from pcb.html) ---------- */
  {
    slug: "graduation-book-cover",
    title: "My Graduation Book Cover",
    category: "pcb",
    date: "",
    featured: false,
    summary: "A PCB cover that lights up my name in RGB, controlled from a phone app.",
    description: [
      "I made a PCB cover that lights up my name in RGB lights, controlled through an app on the phone."
    ],
    tags: ["PCB", "RGB LEDs", "Mobile app"],
    cover: "images/projects/graduation-book-cover/01.jpg",
    gallery: [],
    videos: ["videos/graduation-book-cover/book.mp4"],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "compute-module-4",
    title: "Compute Module 4",
    category: "pcb",
    date: "",
    featured: true,
    summary: "Raspberry Pi Compute Module 4 carrier board based on the manufacturer's reference design.",
    description: [
      "Designed a Raspberry Pi Compute Module 4 board based on the manufacturer's reference design."
    ],
    tags: ["Raspberry Pi CM4", "Multilayer PCB"],
    cover: "images/projects/compute-module-4/01.jpg",
    gallery: [
      "images/projects/compute-module-4/01.jpg",
      "images/projects/compute-module-4/02.jpg",
      "images/projects/compute-module-4/03.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "esp32-rc-car",
    title: "ESP32 Car",
    category: "embedded",
    alsoIn: ["pcb", "solidworks"],
    date: "",
    featured: false,
    summary: "ESP32-S3 remote-controlled car: custom PCBs, wireless control, 3D-printed and laser-cut parts.",
    description: [
      "Developed a PCB-based robotic car powered by ESP32. The project involved custom PCB design using EasyEDA, integration of motor drivers, and implementation of wireless control. Additionally, I designed both 2D and 3D mechanical parts, and fabricated the chassis using laser cutting to achieve a precise and durable structure.",
      "Designed and manufactured a custom PCB for a remote-controlled car using ESP32-S3. The system includes a remote unit (ESP32-S3 + control buttons) communicating wirelessly with the vehicle unit (ESP32-S3) which drives DC motors via a motor driver, has a 5V step-down, 3.3V regulator for MCU, and outputs for lights and a servo. Responsible for schematic, PCB layout, assembly and firmware.",
      "Designed custom 3D parts using SolidWorks and fabricated them with a 3D printer. The parts included aesthetic components, DC motor mounts, and mechanical structures enabling steering through a servo motor. This ensured both functional stability and smooth vehicle movement."
    ],
    tags: ["ESP32-S3", "EasyEDA", "SolidWorks", "3D printing", "Laser cutting", "Motor driver", "Servo"],
    cover: "images/projects/esp32-rc-car/01.jpg",
    gallery: [
      "images/projects/esp32-rc-car/01.jpg",
      "images/projects/esp32-rc-car/02.jpg",
      "images/projects/esp32-rc-car/03.jpg",
      "images/projects/esp32-rc-car/04.jpg",
      "images/projects/esp32-rc-car/05.jpg"
    ],
    videos: ["videos/esp32-rc-car/esp32-car.mp4"],
    poster: "images/projects/esp32-rc-car/poster.jpg",
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "atmega328p-board",
    title: "ATmega328P Board",
    category: "pcb",
    date: "",
    featured: false,
    summary: "Standalone ATmega328P PCB (no Arduino Uno), two boards panelized into one to cut cost.",
    description: [
      "To use the ATmega328P IC without an Arduino Uno board, I made this PCB and combined two boards into one PCB to reduce production cost."
    ],
    tags: ["ATmega328P"],
    cover: "images/projects/atmega328p-board/01.jpg",
    gallery: ["images/projects/atmega328p-board/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "clap-switch",
    title: "On & Off Clap Switch",
    category: "pcb",
    date: "",
    featured: false,
    summary: "An electrical circuit that turns a light on and off by clapping.",
    description: [
      "An electrical circuit that turns a light on and off by clapping."
    ],
    tags: ["Analog circuit"],
    cover: "images/projects/clap-switch/01.jpg",
    gallery: ["images/projects/clap-switch/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },

  /* ---------- Embedded (from embedded.html) ---------- */
  {
    slug: "graduation-project",
    title: "Graduation Project",
    category: "embedded",
    date: "",
    featured: false,
    summary: "Line-following factory robot with gas, humidity, heat and fire sensors, app upload and email alerts.",
    description: [
      "A line-following robot that works in a factory. It has gas, humidity, heat and fire sensors, uploads the sensor readings to an application, and sends an email alert in the event of danger.",
      "It is also equipped with a camera for monitoring and a distance sensor: if there is an obstacle in front of the robot, it stops."
    ],
    tags: ["Line follower", "IoT", "Sensors", "Camera"],
    cover: "images/projects/graduation-project/01.jpg",
    gallery: [
      "images/projects/graduation-project/01.jpg",
      "images/projects/graduation-project/02.jpg",
      "images/projects/graduation-project/03.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "nrf-rc-car",
    title: "nRF24L01 Remote Control Car",
    category: "embedded",
    alsoIn: ["pcb"],
    date: "",
    featured: false,
    summary: "1.5 km remote control car on custom nRF24L01 + ATmega328P transmitter and receiver boards.",
    description: [
      "A 1.5 km remote control car made with Arduino and an nRF24L01 module.",
      "Designed a transmitter and receiver using the nRF24L01 and ATmega328P to send data from one point to another over a distance of up to 1.5 km."
    ],
    tags: ["Arduino", "nRF24L01", "ATmega328P"],
    cover: "images/projects/nrf-rc-car/01.jpg",
    gallery: [
      "images/projects/nrf-rc-car/01.jpg",
      "images/projects/nrf-rc-car/02.jpg",
      "images/projects/nrf-rc-car/03.jpg",
      "images/projects/nrf-rc-car/04.jpg"
    ],
    videos: ["videos/nrf-rc-car/nrf-v.mp4"],
    poster: "images/projects/nrf-rc-car/poster.jpg",
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "timer",
    title: "Timer",
    category: "embedded",
    date: "",
    featured: false,
    summary: "Runs a connected electrical device for a set period, then switches it off.",
    description: [
      "Connect an electrical device to it, then enter a period of time. The device runs for that period and turns off when it ends."
    ],
    tags: ["Embedded"],
    cover: "images/projects/timer/01.jpg",
    gallery: [],
    videos: ["videos/timer/timer.mp4"],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "electronic-safe",
    title: "Electronic Safe",
    category: "embedded",
    date: "",
    featured: false,
    summary: "Password-protected safe with sensors that raise an alarm on a theft attempt.",
    description: [
      "Using several sensors, the safe raises an alarm if someone tries to break in, and it opens when the correct password is entered."
    ],
    tags: ["Arduino", "Sensors", "Keypad"],
    cover: "images/projects/electronic-safe/01.jpg",
    gallery: [
      "images/projects/electronic-safe/01.jpg",
      "images/projects/electronic-safe/02.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },

  /* ---------- Hardware (from hardware.html) ---------- */
  {
    slug: "house-bell",
    title: "House Bell",
    category: "hardware",
    date: "",
    featured: false,
    summary: "Client house bell with four buttons (three tones + light), built in hardware because it was cheaper than a controller.",
    description: [
      "During my training period, a client requested a product that does the following:",
      "A house bell with four buttons on the external panel.",
      "The first button makes a low bell sound.",
      "The second button makes a medium bell sound.",
      "The third button makes a high bell sound.",
      "The fourth button makes a light flash 5 times and then stay on for 5 minutes.",
      "The product could have been built with programmable controllers, but after calculating the cost it was cheaper to build it in hardware.",
      "I designed a PCB for the internal and external panels and combined them together to reduce the cost of manufacturing and importing."
    ],
    tags: ["Discrete logic", "PCB"],
    cover: "images/projects/house-bell/01.jpg",
    gallery: [
      "images/projects/house-bell/01.jpg",
      "images/projects/house-bell/02.jpg"
    ],
    videos: ["videos/house-bell/door-test.mp4"],
    poster: "images/projects/house-bell/poster.jpg",
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "hc595-ne555-name-display",
    title: "HC595 & NE555",
    category: "hardware",
    date: "",
    featured: false,
    summary: "A circuit that lights up my name using shift registers and an NE555 timer.",
    description: [
      "Using the 74HC595 and NE555, I made a circuit that lights up my name."
    ],
    tags: ["74HC595", "NE555"],
    cover: "images/projects/hc595-ne555-name-display/01.jpg",
    gallery: [],
    videos: ["videos/hc595-ne555-name-display/name.mp4"],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "speed-sensor",
    title: "Speed Sensor",
    category: "hardware",
    alsoIn: ["pcb"],
    date: "",
    featured: false,
    summary: "Measures the speed of objects and shows it on a 7-segment display.",
    description: [
      "A speed sensor that measures the speed of objects and displays it on a 7-segment display, using both firmware and hardware circuit components."
    ],
    tags: ["7-segment", "PCB"],
    cover: "images/projects/speed-sensor/01.jpg",
    gallery: ["images/projects/speed-sensor/01.jpg"],
    videos: ["videos/speed-sensor/speed.mp4"],
    poster: "images/projects/speed-sensor/poster.jpg",
    links: { github: "", demo: "", youtube: "" }
  },

  /* ---------- SolidWorks (from solidwork.html) ---------- */
  {
    slug: "sumo-robot",
    title: "SUMO Robot",
    category: "solidworks",
    date: "",
    featured: false,
    summary: "3D robot design in SolidWorks with the PCB inserted into the model.",
    description: [
      "3D design of a robot in SolidWorks, with the PCB inserted into the model for a professional result."
    ],
    tags: ["SolidWorks", "PCB"],
    cover: "images/projects/sumo-robot/01.jpg",
    gallery: [
      "images/projects/sumo-robot/01.jpg",
      "images/projects/sumo-robot/02.jpg",
      "images/projects/sumo-robot/03.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "simba-robot",
    title: "SolidWorks & Altium: Simba Robot",
    category: "solidworks",
    date: "",
    featured: true,
    summary: "2D robot design and motor bases for laser CNC cutting, then a custom PCB for the robot.",
    description: [
      "2D robot design and motor bases for cutting on a laser CNC machine.",
      "After cutting and assembling, I designed a PCB for the robot."
    ],
    tags: ["SolidWorks", "Altium", "Laser CNC"],
    cover: "images/projects/simba-robot/01.jpg",
    gallery: [
      "images/projects/simba-robot/01.jpg",
      "images/projects/simba-robot/02.jpg",
      "images/projects/simba-robot/03.jpg",
      "images/projects/simba-robot/04.jpg",
      "images/projects/simba-robot/05.jpg",
      "images/projects/simba-robot/06.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "mah-robot",
    title: "SolidWorks & Altium: Mah Robot",
    category: "solidworks",
    date: "",
    featured: false,
    summary: "2D robot design and its PCB, then sensors and motors installed on it.",
    description: [
      "Designed the 2D robot and its PCB, then installed the sensors and motors on it."
    ],
    tags: ["SolidWorks", "Altium"],
    cover: "images/projects/mah-robot/01.jpg",
    gallery: [
      "images/projects/mah-robot/01.jpg",
      "images/projects/mah-robot/02.jpg",
      "images/projects/mah-robot/03.jpg"
    ],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },

  /* ---------- Achievements (from "Achievements & Experiences.html") ---------- */
  {
    slug: "bachelor-electronics-engineering",
    title: "Bachelor in Electronics Engineering",
    category: "achievements",
    date: "",
    featured: false,
    summary: "B.Sc. in Electronics Engineering, Yarmouk University (2019–2024).",
    description: [
      "B.Sc. in Electronics Engineering, Yarmouk University (2019–2024).",
      "Five years of electronics, PCB design and embedded systems, finished with a graduation project: a line-following factory robot that monitors gas, humidity, heat and fire and sends email alerts."
    ],
    tags: ["Electronics Engineering", "Yarmouk University"],
    cover: "images/projects/bachelor-electronics-engineering/01.jpg",
    gallery: ["images/projects/bachelor-electronics-engineering/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "iot-advanced-track-2026",
    title: "IoT Advanced Track",
    category: "achievements",
    date: "2026",
    featured: false,
    summary: "132 training hours building ESP32 IoT systems, ROBOTNA Fellowship (GIG | Innovation Nation).",
    description: [
      "Completed 132 training hours in the IoT Advanced Track of the ROBOTNA Fellowship Program, under the GIG | Innovation Nation program, in 2026.",
      "The track covered advanced IoT solutions on ESP32 microcontrollers: real-world system design, sensor integration and connected devices. We built practical projects that linked ESP32 devices to the Blynk platform for remote monitoring, control and automation from a mobile app."
    ],
    tags: ["IoT", "ESP32", "Blynk", "ROBOTNA"],
    cover: "images/projects/iot-advanced-track-2026/01.jpg",
    gallery: ["images/projects/iot-advanced-track-2026/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "rfo-2025-judge",
    title: "Robot Football Olympics 2025",
    category: "achievements",
    date: "2025-12",
    featured: false,
    badge: "Judge",
    summary: "Accredited member of the judging panel at the Robot Football Olympics 2025, Dead Sea, Jordan.",
    description: [
      "Served on the judging panel of the Robot Football Olympics (RFO) 2025, held on December 5–6, 2025 at the Dead Sea, Jordan, and was accredited as a certified member of the RFO 2025 judging panel.",
      "The role covered evaluating the competing teams fairly and keeping the competition to a high standard."
    ],
    tags: ["Robotics", "Competition", "Judging"],
    cover: "images/projects/rfo-2025-judge/01.jpg",
    gallery: ["images/projects/rfo-2025-judge/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "solidworks-course-2025",
    title: "SolidWorks Course",
    category: "achievements",
    date: "2025-09",
    featured: false,
    summary: "30-hour SolidWorks program, The Hope International Company (July–September 2025).",
    description: [
      "Completed a 30-hour SolidWorks program at The Hope International Company, from July 10 to September 12, 2025 (certificate no. 174584021312, issued September 15, 2025)."
    ],
    tags: ["SolidWorks", "Mechanical CAD"],
    cover: "images/projects/solidworks-course-2025/01.jpg",
    gallery: ["images/projects/solidworks-course-2025/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "sumo-contest-2024",
    title: "SUMO Contest 2024",
    category: "achievements",
    date: "",
    featured: false,
    summary: "Supervised four teams in the Sumo Robot competition.",
    description: [
      "My participation in the Sumo Robot competition: I supervised four teams and we achieved a great result. Thanks to my team for the great work."
    ],
    tags: ["Robotics", "Mentoring"],
    cover: "images/projects/sumo-contest-2024/01.jpg",
    gallery: ["images/projects/sumo-contest-2024/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "sumo-contest-2023",
    title: "SUMO Contest 2023",
    category: "achievements",
    date: "",
    featured: false,
    summary: "Supervised two teams in the Sumo Robot competition.",
    description: [
      "My participation in the Sumo Robot competition, where I supervised two teams. Thanks to my team for the great work."
    ],
    tags: ["Robotics", "Mentoring"],
    cover: "images/projects/sumo-contest-2023/01.jpg",
    gallery: ["images/projects/sumo-contest-2023/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "sumo-contest-2021",
    title: "SUMO Contest 2021",
    category: "achievements",
    date: "",
    featured: false,
    summary: "My first Sumo Robot competition, as a team member.",
    description: [
      "My first participation in the Sumo Robot competition, as a member of the team."
    ],
    tags: ["Robotics"],
    cover: "images/projects/sumo-contest-2021/01.jpg",
    gallery: ["images/projects/sumo-contest-2021/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "iot-course",
    title: "IoT Course",
    category: "achievements",
    badge: "Lecturer",
    date: "",
    featured: false,
    summary: "I was a lecturer in a course on the Internet of Things.",
    description: [
      "I was a lecturer in a course on the Internet of Things."
    ],
    tags: ["IoT", "Teaching"],
    cover: "images/projects/iot-course/01.jpg",
    gallery: ["images/projects/iot-course/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  },
  {
    slug: "arduino-course",
    title: "Arduino Course",
    category: "achievements",
    date: "",
    featured: false,
    summary: "The first course I took at university: Arduino Basics.",
    description: [
      "The first course I took at university in my first year was the Arduino Basics course."
    ],
    tags: ["Arduino"],
    cover: "images/projects/arduino-course/01.jpg",
    gallery: ["images/projects/arduino-course/01.jpg"],
    videos: [],
    links: { github: "", demo: "", youtube: "" }
  }
];

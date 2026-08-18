/* ---------------------------------------------------------------------------
   All site copy lives here. Edit this file to change text, reorder work, or
   add a project — nothing else needs to be touched.

   A project:
     id          anchor id, used by the index links
     title       shown in the index and above the media
     year        right-hand column of the index
     medium      one short line under the project title
     credit      optional second line, set apart from the medium
     text        optional paragraph(s); array of strings
     keywords    optional list, set in small caps under the text
     media       array of { type, slug, caption }
                   type   "video" or "image"
                   slug   file name (no extension) under assets/video|image
                   caption  small line under the media

   Orientation and duration come from assets/media-dimensions.js, which the
   asset build writes. After adding a new source file, register its slug in
   tools/build-assets.py and re-run:  python3 tools/build-assets.py
--------------------------------------------------------------------------- */

window.SITE = {
  email: "maying1999718@gmail.com",
  pdf: "assets/Yingxuan-Ma-Portfolio-2026.pdf",

  about: [
    "Yingxuan Ma (Sam) is an experimental CG artist with a background in architecture.",
    "The work is a way of finding out what a new tool can be made to do — 3D scanning, simulation, real-time engines, generative rendering — and the workflow that gets built along the way is usually part of the piece. A vision that arrives as a film may leave as a scan, a printed object, or a room you can walk into."
  ],

  sections: [
    {
      id: "works",
      label: "Works",
      projects: [
        {
          id: "hyperion",
          title: "Hyperion",
          year: "2026",
          medium: "Animation, real-time render",
          credit: "Nollistudio · narration by Dami Lee · 3D scene visualization by Yingxuan Ma",
          text: [
            "A ring habitat drawn as five passes over the same structure: the whole thing taken apart in axonometric, the shell read from outside and in, the movement between levels, the pods that clip onto it, and a long poetry sequence that lets the camera sit still.",
            "Made at Nollistudio, where I worked as architectural 3D scene visualizer — building and lighting the scenes the narration moves through."
          ],
          media: [
            { type: "video", slug: "hyperion-poetry", caption: "Poetry animation" },
            { type: "video", slug: "hyperion-axonometric", caption: "Axonometric exploded view" },
            { type: "video", slug: "hyperion-exterior-interior", caption: "Exterior and interior" },
            { type: "video", slug: "hyperion-levels", caption: "Going to different levels" },
            { type: "video", slug: "hyperion-pods", caption: "Pods connection" }
          ]
        },
        {
          id: "colosseum",
          title: "Roman Colosseum",
          year: "2025",
          medium: "Animation, reconstruction study",
          credit: "Nollistudio · narration by Dami Lee · 3D scene visualization by Yingxuan Ma",
          text: [
            "A reconstruction of Roman imperial architecture assembled in sequence — the Domus Aurea, the Pantheon's oculus, the arena floor and the structure beneath it. The camera moves the way a survey does: around the object first, then through it.",
            "Made at Nollistudio as architectural 3D scene visualizer."
          ],
          media: [
            { type: "video", slug: "colosseum-hypogeum", caption: "Interior, statuary" },
            { type: "video", slug: "colosseum-domus-aurea", caption: "Domus Aurea, aerial" },
            { type: "video", slug: "colosseum-pantheon", caption: "Pantheon, oculus" },
            { type: "video", slug: "colosseum-arena", caption: "Arena" },
            { type: "video", slug: "colosseum-structure", caption: "Structure, wireframe" }
          ]
        },
        {
          id: "guangling",
          title: "广陵散",
          titleAlt: "Guangling San",
          year: "2026",
          medium: "Animation and stills — Flux, Magnific upscale",
          text: [
            "广陵散 is the guqin piece Ji Kang (嵇康, 223–262 CE) played on the execution ground. One of the Seven Sages of the Bamboo Grove, he was condemned on a fabricated charge after refusing to serve the Sima court; three thousand students of the Imperial Academy petitioned for his life and were refused. He asked for his qin, played the piece through to the end, and said that with him Guangling San would be lost.",
            "The project rebuilds the scene the melody is remembered by rather than the melody itself: one figure, one instrument, a landscape that carries on without him. Ji Kang is reconstructed against a historically accurate line drawing, so the figure stays anchored to the record while everything around him is generated."
          ],
          media: [
            { type: "video", slug: "guangling-film", caption: "广陵散 — animation" },
            { type: "image", slug: "guangling-still-1", caption: "Still I" },
            { type: "image", slug: "guangling-still-2", caption: "Still II" },
            { type: "image", slug: "guangling-still-3", caption: "Still III" },
            { type: "image", slug: "guangling-reference", caption: "Historical line drawing of Ji Kang — reference for the figure" }
          ]
        },
        {
          id: "digital-rave",
          title: "Digital Rave",
          year: "2023",
          medium: "Live visuals — Unreal Engine, MetaHuman · 4096×1350 and 4620×900",
          text: [
            "Visuals built for a room rather than a frame: the canvas runs four to five times wider than it is tall, so the image arrives as a wall.",
            "The eyes are a 3D scan of my own face, rebuilt as a MetaHuman in Unreal Engine and then driven until the face stops reading as mine — a portrait scaled past the point where a portrait still works."
          ],
          media: [
            { type: "video", slug: "rave-eyes", caption: "Eyes" },
            { type: "video", slug: "rave-eyes-2", caption: "Eyes II" },
            { type: "video", slug: "rave-lotus", caption: "Lotus" },
            { type: "video", slug: "rave-soul-space", caption: "Soul space" },
            { type: "video", slug: "rave-final", caption: "Final" },
            { type: "image", slug: "rave-test", caption: "Test frame" }
          ]
        },
        {
          id: "scan-art",
          title: "3D Scan Art",
          year: "2023",
          medium: "LiDAR scan, Blender geometry nodes",
          text: [
            "Objects worth keeping, archived by scanning them — a stretch of ground, a fallen branch, a lotus pod — then taken into Blender and pushed around with geometry nodes until the scan turns into something the object never was.",
            "The scans double as source material: the lotus frames sit alongside the generated 3D sequences that came out of them."
          ],
          media: [
            { type: "image", slug: "scan-path", caption: "Path" },
            { type: "image", slug: "scan-render", caption: "Terrain" },
            { type: "image", slug: "scan-path3", caption: "Path III" },
            { type: "image", slug: "scan-path2", caption: "Path II" },
            { type: "image", slug: "scan-lotus", caption: "Lotus, scanned" },
            { type: "image", slug: "scan-lotus2", caption: "Lotus, surface" },
            { type: "image", slug: "scan-post-human", caption: "Post-Human" }
          ]
        },
        {
          id: "birth-of-ai",
          title: "On the Birth of AI",
          year: "2024",
          medium: "Animation",
          text: [
            "Two long takes on the same premise — an intelligence delivered into a room built for looking at it."
          ],
          media: [
            { type: "video", slug: "birth-of-ai-table", caption: "The table" },
            { type: "video", slug: "birth-of-ai-render", caption: "Render I" }
          ]
        }
      ]
    },

    {
      id: "research",
      label: "Research",
      projects: [
        {
          id: "virtual-forest",
          title: "Virtual Forest Reconnection",
          year: "2024",
          medium: "Speculative design — 3D scanning, motion sensing, virtual space",
          text: [
            "The rapid expansion of urbanization has fragmented natural landscapes, leading to a disconnection between humans and the natural world. This speculative design proposes to bridge that gap by reconnecting forests with living spaces through the immersive power of virtual space — using motion sensor technology and 3D scanning to bring the forest into the digital realm while establishing an interstitial relationship with the built environment.",
            "The living space is scanned first, so the digital replica becomes the canvas the virtual forest is overlaid onto. The foliage adapts to the lighting conditions of the room, casting shadows and illuminating its surroundings; weather, time of day, and the species present can all be modified. A device of copper wire, steel frame, Arduino board and motion sensor translates physical movement into action inside the digital ecosystem.",
            "Beyond its ecological argument, the project treats the virtual forest as a platform for transparency — real-time data on forest cover, logging and conservation — and digital architecture as a medium anyone can build and share in, one that transcends architecture's usual role as a status symbol."
          ],
          media: [
            { type: "image", slug: "vfr-interior", caption: "Computation and 3D scanning representation" },
            { type: "image", slug: "vfr-board", caption: "Research board — space analysis, scanning, virtual living space" },
            { type: "image", slug: "vfr-device", caption: "Computation device — steel frame, copper wire, Arduino, motion sensor" }
          ]
        },
        {
          id: "exploratory-workflow",
          title: "Exploratory Workflow",
          year: "2024",
          medium: "Coral sample, 3D scan, 3D print, vacuum form, ink, VR",
          text: [
            "Explore the relationship between the digital and physical realm. The increasing use of technology has changed the way we approach art and design, creating new opportunities and tools for young artists and designers to extend our imagination.",
            "Here the workflow is the piece. A coral sample from the Nature Lab is scanned, computed, printed and vacuum formed, then scanned back in and pushed out again through ink and print media, and finally rebuilt as a space in Mozilla VR Hubs. I approached this project with the intention to jump back and forth between the physical and digital realm, and let the process lead and guide me — far enough down the road that the two stopped separating."
          ],
          keywords: [
            "01 Observation — Nature Lab coral sample",
            "02 3D scanning + digital computation",
            "03 3D print + vacuum form",
            "04 3D scanning + digital computation",
            "05 Ink / print media",
            "06 Mozilla VR Hubs"
          ],
          media: [
            { type: "video", slug: "exploratory-speculation", caption: "Speculation sequence" },
            { type: "image", slug: "exploratory-board", caption: "Research board — stages, material tests, digital environment mapping" }
          ]
        },
        {
          id: "techland",
          title: "Techland",
          year: "2024",
          medium: "Simulation, scan, drawing",
          credit: "Instructor: Shona Kitchen",
          text: [
            "Through the exploration of Turing's theory on non-deterministic machines, the project draws on three interconnected perspectives: human perception, the intelligence of mycelium, and the role of machines in shaping our experiences.",
            "Slime mold simulations built in Grasshopper mimic another species in order to document a landscape. By intertwining these perspectives, the project probes beyond current technology, challenging the deterministic narratives often ascribed to the conventional idea of technology."
          ],
          media: [
            { type: "image", slug: "techland-scan-1", caption: "Scan I" },
            { type: "image", slug: "techland-scan-2", caption: "Scan II" },
            { type: "image", slug: "techland-scan-3", caption: "Scan III" },
            { type: "image", slug: "techland-growth", caption: "Growth over survey" },
            { type: "image", slug: "techland-method", caption: "Method — observation, image processing, 3D experience" }
          ]
        },
        {
          id: "fingertips",
          title: "Upon Our Fingertips",
          year: "2025",
          medium: "Render, architectural drawing",
          text: [
            "An architecture assembled from a fixed set of parts — an alphabet of pieces that a crowd can spell things with. The drawing holds two states at once: the ground it came from, and the thing suspended above it."
          ],
          keywords: [
            "New form of societal organization",
            "Social interaction in the virtual world",
            "Limitations and boundaries",
            "Architectural alphabet",
            "Collective modularity"
          ],
          media: [
            { type: "image", slug: "fingertips-render", caption: "Final render" },
            { type: "image", slug: "fingertips-detail", caption: "Detail" }
          ]
        }
      ]
    },

    {
      id: "experiments",
      label: "Experiments",
      projects: [
        {
          id: "chladni",
          title: "Chladni Plate",
          year: "2026",
          medium: "Simulation series",
          text: [
            "Standing waves driven across five geometries. Same physics each time; the figure it settles into belongs to the shape it is running over."
          ],
          media: [
            { type: "video", slug: "chladni-plate", caption: "Plate" },
            { type: "video", slug: "chladni-cube", caption: "Cube" },
            { type: "video", slug: "chladni-column", caption: "Column" },
            { type: "video", slug: "chladni-rosette", caption: "Rosette" },
            { type: "video", slug: "chladni-sphere", caption: "Sphere" }
          ]
        },
        {
          id: "n1457",
          title: "1457",
          year: "2025",
          medium: "Animation",
          media: [{ type: "video", slug: "exp-1457", caption: "1457" }]
        },
        {
          id: "studies",
          title: "Orbital Studies",
          year: "2025",
          medium: "Stills",
          text: ["Two single-frame studies — a machine turned until it reads as an eye."],
          media: [
            { type: "image", slug: "study-orbital", caption: "Study I" },
            { type: "image", slug: "study-aperture", caption: "Study II" }
          ]
        }
      ]
    },

    {
      id: "archive",
      label: "Archive",
      projects: [
        {
          id: "void-chair",
          title: "Void Chair",
          year: "2024",
          medium: "Object — steel, wood, elastic cord",
          text: [
            "Made during an exchange year in Copenhagen, after visiting and studying the Danish design studios of Arne Jacobsen and Fritz Hansen — craftsmanship tradition set against industrial functionality and rationalist style.",
            "The work aims to convey a sense of spirituality in the act of sitting. The elastic cord underneath provides a strange yet comforting sensation of buoyancy and uncertainty, mirroring how modern society often places us in unfamiliar, uncharted states that we accept without question or acknowledgment."
          ],
          media: [
            { type: "image", slug: "void-chair-object", caption: "Void Chair" },
            { type: "image", slug: "void-chair-front", caption: "Front" },
            { type: "image", slug: "void-chair-side", caption: "Side" },
            { type: "image", slug: "void-chair-use", caption: "In use" }
          ]
        }
      ]
    }
  ]
};

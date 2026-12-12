# Apex Table

Apex Table is a fictional bowls, smoothies, and parfait restaurant in Indiranagar, Bengaluru. The site has three sections for the restaurant introduction, the menu and a table enquiry.

## Run locally

From this directory, start the included static preview server. It supports video byte ranges so browsers can seek to the finished parfait layers.

```sh
python3 serve.py
```

Open [localhost:8000](http://localhost:8000). A static server enables the Three.js module. The project includes local copies of the food gallery images and the original menu template media. The original parfait clips are bundled without re-encoding. The site uses Google Fonts when online and system font fallbacks when offline. The site itself needs no build step, account, backend, or API keys.

## Implementation notes

The hero, menu, enquiry form and footer reveal their text and controls as they enter view. The menu thumbnails and interactive experiences show a loading indicator if their media takes time to load. Text reveals and looping loading motion respect the browser’s reduced-motion setting.

- **Menu gallery** uses Three.js r170 to bend and animate 14 image cards on a scroll-pinned spiral. Arrow keys move through the food gallery, Enter opens the active card, and Escape closes the dialog. A CSS-rendered gallery is available if WebGL fails.
- **Cold blends** uses the four original sprite sheets. The slides use an eased 760 ms wipe, synchronized layers, and floating fruit. Visitors can use the arrows, flavour buttons, keyboard or swipe, and can pause autoplay.
- **Bowl counter** supports mouse or touch drag-and-drop, tap-to-select with an Add button, and keyboard selection. Dropping the first topping adds the sushi rice base. The bento accepts drops across its whole surface and places sides in the separate compartment. Sauces can be drawn over the bowl. The recipe supports undo, garnish, an itemized receipt and simulated checkout.
- **Parfait bar** uses the seven original pour videos. Scrolling scrubs through the seven pour clips as the stage stays pinned. The timeline slider offers the same control by touch or keyboard. Each completed layer updates the price and ingredient labels. The optional crunch can be skipped. Reduced-motion mode seeks to the completed layer.
- **Table enquiry** checks name, email, date, time and party size. It uses Bengaluru service hours and shows validation beside related fields. The enquiry and ordering interactions simulate submission in the browser and send no personal data.

The original reference image and video URLs are in `media.js`. The locally bundled Three.js license is in `vendor/THREE-LICENSE.txt`.

The food gallery uses built-in image generation. The prompt requested a 4-by-4 sheet of natural-daylight food photography featuring poke bowls, sides, smoothies and parfaits on ivory, sage and blush backgrounds. The cropped gallery images are in `assets/food/`.

### Food gallery image prompt

> Use case: photorealistic-natural. Generate one high-resolution square culinary photo contact sheet as a raster asset for a stylish modern Bengaluru restaurant website. Precisely 4 columns by 4 rows of independent equally sized square food photos, each cell edge-to-edge, straight grid boundaries at 25%, 50%, 75%, no padding, separators, text, logos, watermarks, humans, or letters. Every cell will be cropped and used as one photo, so centered plated food with breathing room in each cell. All are elevated authentic editorial food photography with detailed fresh textures and natural soft daylight. Alternate warm ivory, sage green and muted blush studio table backdrops so neighbors are distinct. Row 1 left to right: colorful salmon poke rice bowl with avocado, cucumber and edamame on olive ceramic; tuna poke bowl with radish; avocado and edamame bowl; mango cucumber rice bowl. Row 2: seared gyoza on a cream plate; miso soup cup; crisp prawn crackers; salmon poke bowl with visible red spicy mayo drizzle. Row 3: bright purple berry smoothie glass; lime green kiwi smoothie glass; creamy pale yellow banana smoothie glass; pink strawberry smoothie glass. Row 4: layered strawberry yogurt granola parfait in a large clear mason jar; honey granola parfait; closeup fresh raspberries and strawberries on yogurt; closeup of a bowl of honey toasted granola. Horizontal and vertical placement must follow the exact grid order.

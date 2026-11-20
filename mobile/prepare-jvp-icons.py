
from PIL import Image

WHITE = (255, 255, 255, 255)

source = Image.open("assets/jvp-logo.png").convert("RGBA")

# Crop transparent outer margins
bbox = source.getchannel("A").getbbox()
logo = source.crop(bbox)

def fit_logo(image, max_size):
    ratio = min(max_size / image.width, max_size / image.height)
    size = (
        round(image.width * ratio),
        round(image.height * ratio)
    )
    return image.resize(size, Image.Resampling.LANCZOS)

# 1. Main app icon: white background
icon = Image.new("RGBA", (1024, 1024), WHITE)
main_logo = fit_logo(logo, 800)
icon.alpha_composite(
    main_logo,
    ((1024 - main_logo.width) // 2,
     (1024 - main_logo.height) // 2)
)
icon.save("assets/icon.png")

# 2. Android adaptive foreground: transparent
foreground = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
android_logo = fit_logo(logo, 320)
foreground.alpha_composite(
    android_logo,
    ((512 - android_logo.width) // 2,
     (512 - android_logo.height) // 2)
)
foreground.save("assets/android-icon-foreground.png")

# 3. Monochrome Android icon
mono = Image.new("RGBA", logo.size, WHITE)
mono.putalpha(logo.getchannel("A"))

mono_logo = fit_logo(mono, 280)
monochrome = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
monochrome.alpha_composite(
    mono_logo,
    ((432 - mono_logo.width) // 2,
     (432 - mono_logo.height) // 2)
)
monochrome.save("assets/android-icon-monochrome.png")

# 4. Android adaptive background
background = Image.new("RGBA", (512, 512), WHITE)
background.save("assets/android-icon-background.png")

print("White-background JVP icons generated successfully!")

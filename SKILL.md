---
name: stable-diffusion-medium
description: >
  使用 Stable Diffusion 3 Medium 模型生成图片。当用户想要画图、生成图像时使用。
---

# Stable Diffusion 3 绘画助手

## When to Run
- 用户请求生成一张新图片。
- 用户描述了视觉场景并希望画出来。
- 用户提到“SD3”、“AI绘画”等关键词。

## Workflow
1. 理解用户需求，提取主题、风格、细节。
2. 如果用户描述是中文，将其翻译/优化为高质量的英文提示词。
3. 调用 `generate_image_with_sd3` 工具，传递优化后的提示词和其他可选参数（尺寸、负面提示等）。
4. 将生成的图片返回给用户。

## Output Format
直接呈现图片，无需额外文字。

## Examples
**用户输入**: "画一只在太空里冲浪的猫"
**你的思考**: 优化为英文提示词 "A cat surfing in outer space, vibrant nebula background, stars, digital art"
**执行**: 调用 `generate_image_with_sd3`，参数 `{ "prompt": "A cat surfing in outer space, vibrant nebula background, stars, digital art" }`
**结果**: 返回生成的图片。

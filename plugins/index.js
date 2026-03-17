// plugin/index.js
import { Type } from "@sinclair/typebox";
import fetch from "node-fetch";  // 确保安装了 node-fetch，或使用 Node 18+ 内置 fetch

export default function (api) {
  api.registerTool({
    name: "generate_image_with_sd3",
    description: "根据用户的文字描述，使用 Stable Diffusion 3 Medium 模型生成一张图片。",
    parameters: Type.Object({
      prompt: Type.String({ description: "用于生成图片的详细文字描述，建议用英文。" }),
      negative_prompt: Type.Optional(Type.String({ description: "不想出现在图片中的内容，默认空。" })),
      cfg_scale: Type.Optional(Type.Number({ description: "提示词相关性，默认5。", default: 5 })),
      aspect_ratio: Type.Optional(Type.String({ description: "图片宽高比，如 16:9、1:1，默认 16:9。", default: "16:9" })),
      steps: Type.Optional(Type.Number({ description: "生成步数，默认50。", default: 50 })),
      seed: Type.Optional(Type.Number({ description: "随机种子，0表示随机，默认0。", default: 0 })),
    }),
    async execute(toolCallId, params) {
      // 从插件配置中读取敏感信息
      const apiKey = api.config.apiKey;
      const apiUrl = api.config.apiUrl;

      if (!apiKey || !apiUrl) {
        return {
          content: [{
            type: "text",
            text: "SD3 插件配置错误：缺少 API 密钥或 URL，请检查环境变量和配置文件。"
          }],
        };
      }

      // 构造请求 payload（兼容 NVIDIA API 格式）
      const payload = {
        prompt: params.prompt,
        cfg_scale: params.cfg_scale || 5,
        aspect_ratio: params.aspect_ratio || "16:9",
        seed: params.seed || 0,
        steps: params.steps || 50,
        negative_prompt: params.negative_prompt || "",
      };

      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
            "Accept": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`API 调用失败 (${response.status}): ${errorText}`);
        }

        const result = await response.json();

        // 根据 NVIDIA API 的实际返回格式提取图片数据
        // 假设返回的 JSON 中包含一个 image_base64 字段（也可能是其他结构，请根据实际调整）
        if (!result.image_base64) {
          // 如果返回的是其他格式，比如 images[0].base64，则需要相应修改
          throw new Error("API 返回数据中未找到图片字段");
        }

        return {
          content: [{
            type: "image",
            data: result.image_base64,  // base64 字符串（不含 data:image/png;base64, 前缀）
            format: "png",               // 根据实际图片格式设定
          }],
        };
      } catch (error) {
        api.logger.error("图片生成失败:", error);
        return {
          content: [{
            type: "text",
            text: `图片生成失败：${error.message}`
          }],
        };
      }
    },
  });

  api.logger.info("SD3 Image Generator Plugin 已加载！");
}

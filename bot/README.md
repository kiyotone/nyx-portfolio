# Reference desk model

The site's chat is a small LLM that answers as you. It runs in the visitor's browser (WebGPU via WebLLM), so hosting it costs nothing.

## It already works without training

With `NEXT_PUBLIC_BOT_MODEL_URL` unset, the desk runs the stock **Qwen2.5-1.5B-Instruct**. That model gets your facts from the system prompt, which is built from `content/*.ts` and also served at `/facts.txt`. Fine-tuning only teaches it your voice and to say "not sure, email me" instead of guessing.

## Fine-tune it with no GPU of your own

You use Google Colab's free T4 GPU. Kaggle Notebooks also work (about 30 free GPU hours a week).

1. Edit `dataset.jsonl`. Rewrite the answers in your own words and grow it to 150–300 lines. Ask the same question 3–5 different ways.
   - Every fact in an answer must also be in `/facts.txt`. Otherwise you teach it to make things up.
   - Keep answers short. A 1.5B model copies the length you train it on.
   - Never add your phone number, salary or anything private. Anyone can download the model.
2. Open `train_colab.ipynb` in Colab (File → Upload notebook) and set **Runtime → T4 GPU**.
3. Run every cell. It trains (about 10 min), converts the model to WebLLM format, and uploads it to your Hugging Face account.
4. Set the printed URL as the `BOT_MODEL_URL` repository variable on GitHub (Settings → Secrets and variables → Actions → Variables). The Pages workflow passes it to the build as `NEXT_PUBLIC_BOT_MODEL_URL`. On Vercel, set it as an environment variable instead.
5. Push. The desk now loads your model.

When you change `content/*.ts`, the prompt changes too. Retrain whenever the facts change a lot, so train and serve see the same text.

## Who can run it

Anyone on a browser with WebGPU: recent Chrome or Edge on Windows, macOS or ChromeOS, Safari 26+, Chrome on newer Android, and Firefox 141+ on Windows. An integrated GPU, like the Intel UHD in a typical laptop, is enough for a 1.5B model, just slower. Everyone else gets a polite fallback with your email.

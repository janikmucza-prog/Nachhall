# reihe.py auftraege.json : [[name,seed,breite,lora,prompt,[refs]]]
import sys,time,json,os
from stable_diffusion_cpp import StableDiffusion
sd=StableDiffusion(diffusion_model_path='klein.gguf',llm_path='qwen.gguf',vae_path='vae.safetensors',lora_model_dir='.',diffusion_flash_attn=True,n_threads=4,verbose=False)
for n,s,b,l,p,r in json.load(open(sys.argv[1])):
    t=time.time();k=dict(prompt=p+(f' <lora:pixel_c:{l}>' if l else ''),width=b,height=b,sample_steps=4,cfg_scale=1.0,seed=s)
    if r:k['ref_images']=r
    sd.generate_image(**k)[0].save(f'aus/{n}_{s}.png');print(n,s,round(time.time()-t),'s',flush=True)

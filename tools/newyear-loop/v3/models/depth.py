import onnxruntime as ort,numpy as np,cv2,sys
s=ort.InferenceSession('out/v3/models/depth.onnx');n=s.get_inputs()[0].name;T=[]
for i in '15675189 15376847 11019494 23369193 28988835 19271527 1663381 6178648'.split():
    im=cv2.imread(f'out/v3/photos/{i}.jpg');h,w=im.shape[:2];k=770/min(h,w);W,H=int(w*k/14)*14,int(h*k/14)*14
    x=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)[:,:,::-1]/255.;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f')
    d=s.run(None,{n:x})[0].squeeze();d=(d-d.min())/(d.max()-d.min());np.save(f'out/v3/photos/{i}_d.npy',d.astype('f'))

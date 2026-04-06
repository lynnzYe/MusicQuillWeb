var o_=Object.defineProperty;var u_=(Pt,at,Kt)=>at in Pt?o_(Pt,at,{enumerable:!0,configurable:!0,writable:!0,value:Kt}):Pt[at]=Kt;var Hf=(Pt,at,Kt)=>u_(Pt,typeof at!="symbol"?at+"":at,Kt);(function(){"use strict";/*!
 * ONNX Runtime Web v1.24.2
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var ui=Object.defineProperty,Kf=Object.getOwnPropertyDescriptor,Qf=Object.getOwnPropertyNames,Zf=Object.prototype.hasOwnProperty,Yf=(e=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(e,{get:(t,r)=>(typeof require<"u"?require:t)[r]}):e)(function(e){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+e+'" is not supported')}),q=(e,t)=>()=>(e&&(t=e(e=0)),t),Ut=(e,t)=>{for(var r in t)ui(e,r,{get:t[r],enumerable:!0})},Xf=(e,t,r,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of Qf(t))!Zf.call(e,n)&&n!==r&&ui(e,n,{get:()=>t[n],enumerable:!(i=Kf(t,n))||i.enumerable});return e},Qt=e=>Xf(ui({},"__esModule",{value:!0}),e),Zt,st,qt,va,xa,Ta=q(()=>{Zt=new Map,st=[],qt=(e,t,r)=>{if(t&&typeof t.init=="function"&&typeof t.createInferenceSessionHandler=="function"){let i=Zt.get(e);if(i===void 0)Zt.set(e,{backend:t,priority:r});else{if(i.priority>r)return;if(i.priority===r&&i.backend!==t)throw new Error(`cannot register backend "${e}" using priority ${r}`)}if(r>=0){let n=st.indexOf(e);n!==-1&&st.splice(n,1);for(let a=0;a<st.length;a++)if(Zt.get(st[a]).priority<=r){st.splice(a,0,e);return}st.push(e)}return}throw new TypeError("not a valid backend")},va=async e=>{let t=Zt.get(e);if(!t)return"backend not found.";if(t.initialized)return t.backend;if(t.aborted)return t.error;{let r=!!t.initPromise;try{return r||(t.initPromise=t.backend.init(e)),await t.initPromise,t.initialized=!0,t.backend}catch(i){return r||(t.error=`${i}`,t.aborted=!0),t.error}finally{delete t.initPromise}}},xa=async e=>{let t=e.executionProviders||[],r=t.map(l=>typeof l=="string"?l:l.name),i=r.length===0?st:r,n,a=[],s=new Set;for(let l of i){let d=await va(l);typeof d=="string"?a.push({name:l,err:d}):(n||(n=d),n===d&&s.add(l))}if(!n)throw new Error(`no available backend found. ERR: ${a.map(l=>`[${l.name}] ${l.err}`).join(", ")}`);for(let{name:l,err:d}of a)r.includes(l)&&console.warn(`removing requested execution provider "${l}" from session options because it is not available: ${d}`);let u=t.filter(l=>s.has(typeof l=="string"?l:l.name));return[n,new Proxy(e,{get:(l,d)=>d==="executionProviders"?u:Reflect.get(l,d)})]}}),Jf=q(()=>{Ta()}),Sa,em=q(()=>{Sa="1.24.2"}),li,Ie,ka=q(()=>{em(),li="warning",Ie={wasm:{},webgl:{},webgpu:{},versions:{common:Sa},set logLevel(e){if(e!==void 0){if(typeof e!="string"||["verbose","info","warning","error","fatal"].indexOf(e)===-1)throw new Error(`Unsupported logging level: ${e}`);li=e}},get logLevel(){return li}},Object.defineProperty(Ie,"logLevel",{enumerable:!0})}),me,tm=q(()=>{ka(),me=Ie}),Ia,Ea,rm=q(()=>{Ia=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);r.width=e.dims[3],r.height=e.dims[2];let i=r.getContext("2d");if(i!=null){let n,a;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(n=e.dims[2],a=e.dims[3]):(n=e.dims[3],a=e.dims[2]);let s=(t==null?void 0:t.format)!==void 0?t.format:"RGB",u=t==null?void 0:t.norm,l,d;u===void 0||u.mean===void 0?l=[255,255,255,255]:typeof u.mean=="number"?l=[u.mean,u.mean,u.mean,u.mean]:(l=[u.mean[0],u.mean[1],u.mean[2],0],u.mean[3]!==void 0&&(l[3]=u.mean[3])),u===void 0||u.bias===void 0?d=[0,0,0,0]:typeof u.bias=="number"?d=[u.bias,u.bias,u.bias,u.bias]:(d=[u.bias[0],u.bias[1],u.bias[2],0],u.bias[3]!==void 0&&(d[3]=u.bias[3]));let h=a*n,c=0,m=h,y=h*2,_=-1;s==="RGBA"?(c=0,m=h,y=h*2,_=h*3):s==="RGB"?(c=0,m=h,y=h*2):s==="RBG"&&(c=0,y=h,m=h*2);for(let w=0;w<a;w++)for(let T=0;T<n;T++){let $=(e.data[c++]-d[0])*l[0],b=(e.data[m++]-d[1])*l[1],I=(e.data[y++]-d[2])*l[2],k=_===-1?255:(e.data[_++]-d[3])*l[3];i.fillStyle="rgba("+$+","+b+","+I+","+k+")",i.fillRect(T,w,1,1)}if("toDataURL"in r)return r.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},Ea=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),i;if(r!=null){let n,a,s;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(n=e.dims[2],a=e.dims[1],s=e.dims[3]):(n=e.dims[3],a=e.dims[2],s=e.dims[1]);let u=t!==void 0&&t.format!==void 0?t.format:"RGB",l=t==null?void 0:t.norm,d,h;l===void 0||l.mean===void 0?d=[255,255,255,255]:typeof l.mean=="number"?d=[l.mean,l.mean,l.mean,l.mean]:(d=[l.mean[0],l.mean[1],l.mean[2],255],l.mean[3]!==void 0&&(d[3]=l.mean[3])),l===void 0||l.bias===void 0?h=[0,0,0,0]:typeof l.bias=="number"?h=[l.bias,l.bias,l.bias,l.bias]:(h=[l.bias[0],l.bias[1],l.bias[2],0],l.bias[3]!==void 0&&(h[3]=l.bias[3]));let c=a*n;if(t!==void 0&&(t.format!==void 0&&s===4&&t.format!=="RGBA"||s===3&&t.format!=="RGB"&&t.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let m=4,y=0,_=1,w=2,T=3,$=0,b=c,I=c*2,k=-1;u==="RGBA"?($=0,b=c,I=c*2,k=c*3):u==="RGB"?($=0,b=c,I=c*2):u==="RBG"&&($=0,I=c,b=c*2),i=r.createImageData(n,a);for(let E=0;E<a*n;y+=m,_+=m,w+=m,T+=m,E++)i.data[y]=(e.data[$++]-h[0])*d[0],i.data[_]=(e.data[b++]-h[1])*d[1],i.data[w]=(e.data[I++]-h[2])*d[2],i.data[T]=k===-1?255:(e.data[k++]-h[3])*d[3]}else throw new Error("Can not access image data");return i}}),vr,za,Ca,Aa,Oa,Ma,im=q(()=>{pi(),vr=(e,t)=>{if(e===void 0)throw new Error("Image buffer must be defined");if(t.height===void 0||t.width===void 0)throw new Error("Image height and width must be defined");if(t.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:r,width:i}=t,n=t.norm??{mean:255,bias:0},a,s;typeof n.mean=="number"?a=[n.mean,n.mean,n.mean,n.mean]:a=[n.mean[0],n.mean[1],n.mean[2],n.mean[3]??255],typeof n.bias=="number"?s=[n.bias,n.bias,n.bias,n.bias]:s=[n.bias[0],n.bias[1],n.bias[2],n.bias[3]??0];let u=t.format!==void 0?t.format:"RGBA",l=t.tensorFormat!==void 0&&t.tensorFormat!==void 0?t.tensorFormat:"RGB",d=r*i,h=l==="RGBA"?new Float32Array(d*4):new Float32Array(d*3),c=4,m=0,y=1,_=2,w=3,T=0,$=d,b=d*2,I=-1;u==="RGB"&&(c=3,m=0,y=1,_=2,w=-1),l==="RGBA"?I=d*3:l==="RBG"?(T=0,b=d,$=d*2):l==="BGR"&&(b=0,$=d,T=d*2);for(let k=0;k<d;k++,m+=c,_+=c,y+=c,w+=c)h[T++]=(e[m]+s[0])/a[0],h[$++]=(e[y]+s[1])/a[1],h[b++]=(e[_]+s[2])/a[2],I!==-1&&w!==-1&&(h[I++]=(e[w]+s[3])/a[3]);return l==="RGBA"?new Me("float32",h,[1,4,r,i]):new Me("float32",h,[1,3,r,i])},za=async(e,t)=>{let r=typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement,i=typeof ImageData<"u"&&e instanceof ImageData,n=typeof ImageBitmap<"u"&&e instanceof ImageBitmap,a=typeof e=="string",s,u=t??{},l=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},d=h=>typeof HTMLCanvasElement<"u"&&h instanceof HTMLCanvasElement||h instanceof OffscreenCanvas?h.getContext("2d"):null;if(r){let h=l();h.width=e.width,h.height=e.height;let c=d(h);if(c!=null){let m=e.height,y=e.width;if(t!==void 0&&t.resizedHeight!==void 0&&t.resizedWidth!==void 0&&(m=t.resizedHeight,y=t.resizedWidth),t!==void 0){if(u=t,t.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");u.tensorFormat="RGBA",u.height=m,u.width=y}else u.tensorFormat="RGBA",u.height=m,u.width=y;c.drawImage(e,0,0),s=c.getImageData(0,0,y,m).data}else throw new Error("Can not access image data")}else if(i){let h,c;if(t!==void 0&&t.resizedWidth!==void 0&&t.resizedHeight!==void 0?(h=t.resizedHeight,c=t.resizedWidth):(h=e.height,c=e.width),t!==void 0&&(u=t),u.format="RGBA",u.height=h,u.width=c,t!==void 0){let m=l();m.width=c,m.height=h;let y=d(m);if(y!=null)y.putImageData(e,0,0),s=y.getImageData(0,0,c,h).data;else throw new Error("Can not access image data")}else s=e.data}else if(n){if(t===void 0)throw new Error("Please provide image config with format for Imagebitmap");let h=l();h.width=e.width,h.height=e.height;let c=d(h);if(c!=null){let m=e.height,y=e.width;return c.drawImage(e,0,0,y,m),s=c.getImageData(0,0,y,m).data,u.height=m,u.width=y,vr(s,u)}else throw new Error("Can not access image data")}else{if(a)return new Promise((h,c)=>{let m=l(),y=d(m);if(!e||!y)return c();let _=new Image;_.crossOrigin="Anonymous",_.src=e,_.onload=()=>{m.width=_.width,m.height=_.height,y.drawImage(_,0,0,m.width,m.height);let w=y.getImageData(0,0,m.width,m.height);u.height=m.height,u.width=m.width,h(vr(w.data,u))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(s!==void 0)return vr(s,u);throw new Error("Input data provided is not supported - aborted tensor creation")},Ca=(e,t)=>{let{width:r,height:i,download:n,dispose:a}=t,s=[1,i,r,4];return new Me({location:"texture",type:"float32",texture:e,dims:s,download:n,dispose:a})},Aa=(e,t)=>{let{dataType:r,dims:i,download:n,dispose:a}=t;return new Me({location:"gpu-buffer",type:r??"float32",gpuBuffer:e,dims:i,download:n,dispose:a})},Oa=(e,t)=>{let{dataType:r,dims:i,download:n,dispose:a}=t;return new Me({location:"ml-tensor",type:r??"float32",mlTensor:e,dims:i,download:n,dispose:a})},Ma=(e,t,r)=>new Me({location:"cpu-pinned",type:e,data:t,dims:r??[t.length]})}),wt,Yt,di,Ba,nm=q(()=>{wt=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array],["int4",Uint8Array],["uint4",Uint8Array]]),Yt=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),di=!1,Ba=()=>{if(!di){di=!0;let e=typeof BigInt64Array<"u"&&BigInt64Array.from,t=typeof BigUint64Array<"u"&&BigUint64Array.from,r=globalThis.Float16Array,i=typeof r<"u"&&r.from;e&&(wt.set("int64",BigInt64Array),Yt.set(BigInt64Array,"int64")),t&&(wt.set("uint64",BigUint64Array),Yt.set(BigUint64Array,"uint64")),i?(wt.set("float16",r),Yt.set(r,"float16")):wt.set("float16",Uint16Array)}}}),Ra,Na,am=q(()=>{pi(),Ra=e=>{let t=1;for(let r=0;r<e.length;r++){let i=e[r];if(typeof i!="number"||!Number.isSafeInteger(i))throw new TypeError(`dims[${r}] must be an integer, got: ${i}`);if(i<0)throw new RangeError(`dims[${r}] must be a non-negative integer, got: ${i}`);t*=i}return t},Na=(e,t)=>{switch(e.location){case"cpu":return new Me(e.type,e.data,t);case"cpu-pinned":return new Me({location:"cpu-pinned",data:e.data,type:e.type,dims:t});case"texture":return new Me({location:"texture",texture:e.texture,type:e.type,dims:t});case"gpu-buffer":return new Me({location:"gpu-buffer",gpuBuffer:e.gpuBuffer,type:e.type,dims:t});case"ml-tensor":return new Me({location:"ml-tensor",mlTensor:e.mlTensor,type:e.type,dims:t});default:throw new Error(`tensorReshape: tensor location ${e.location} is not supported`)}}}),Me,pi=q(()=>{rm(),im(),nm(),am(),Me=class{constructor(e,t,r){Ba();let i,n;if(typeof e=="object"&&"location"in e)switch(this.dataLocation=e.location,i=e.type,n=e.dims,e.location){case"cpu-pinned":{let s=wt.get(i);if(!s)throw new TypeError(`unsupported type "${i}" to create tensor from pinned buffer`);if(!(e.data instanceof s))throw new TypeError(`buffer should be of type ${s.name}`);this.cpuData=e.data;break}case"texture":{if(i!=="float32")throw new TypeError(`unsupported type "${i}" to create tensor from texture`);this.gpuTextureData=e.texture,this.downloader=e.download,this.disposer=e.dispose;break}case"gpu-buffer":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from gpu buffer`);this.gpuBufferData=e.gpuBuffer,this.downloader=e.download,this.disposer=e.dispose;break}case"ml-tensor":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint64"&&i!=="int8"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from MLTensor`);this.mlTensorData=e.mlTensor,this.downloader=e.download,this.disposer=e.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let s,u;if(typeof e=="string")if(i=e,u=r,e==="string"){if(!Array.isArray(t))throw new TypeError("A string tensor's data must be a string array.");s=t}else{let l=wt.get(e);if(l===void 0)throw new TypeError(`Unsupported tensor type: ${e}.`);if(Array.isArray(t)){if(e==="float16"&&l===Uint16Array||e==="uint4"||e==="int4")throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${l.name} as data.`);e==="uint64"||e==="int64"?s=l.from(t,BigInt):s=l.from(t)}else if(t instanceof l)s=t;else if(t instanceof Uint8ClampedArray)if(e==="uint8")s=Uint8Array.from(t);else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");else if(e==="float16"&&t instanceof Uint16Array&&l!==Uint16Array)s=new globalThis.Float16Array(t.buffer,t.byteOffset,t.length);else throw new TypeError(`A ${i} tensor's data must be type of ${l}`)}else if(u=t,Array.isArray(e)){if(e.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let l=typeof e[0];if(l==="string")i="string",s=e;else if(l==="boolean")i="bool",s=Uint8Array.from(e);else throw new TypeError(`Invalid element type of data array: ${l}.`)}else if(e instanceof Uint8ClampedArray)i="uint8",s=Uint8Array.from(e);else{let l=Yt.get(e.constructor);if(l===void 0)throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);i=l,s=e}if(u===void 0)u=[s.length];else if(!Array.isArray(u))throw new TypeError("A tensor's dims must be a number array");n=u,this.cpuData=s,this.dataLocation="cpu"}let a=Ra(n);if(this.cpuData&&a!==this.cpuData.length&&!((i==="uint4"||i==="int4")&&Math.ceil(a/2)===this.cpuData.length))throw new Error(`Tensor's size(${a}) does not match data length(${this.cpuData.length}).`);this.type=i,this.dims=n,this.size=a}static async fromImage(e,t){return za(e,t)}static fromTexture(e,t){return Ca(e,t)}static fromGpuBuffer(e,t){return Aa(e,t)}static fromMLTensor(e,t){return Oa(e,t)}static fromPinnedBuffer(e,t,r){return Ma(e,t,r)}toDataURL(e){return Ia(this,e)}toImageData(e){return Ea(this,e)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}get mlTensor(){if(this.ensureValid(),!this.mlTensorData)throw new Error("The data is not stored as a WebNN MLTensor.");return this.mlTensorData}async getData(e){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":case"ml-tensor":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let t=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=t,e&&this.disposer&&(this.disposer(),this.disposer=void 0),t}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.mlTensorData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(e){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return Na(this,e)}}}),Te,Da=q(()=>{pi(),Te=Me}),xr,ci,Ke,qe,bt,$t,Pa=q(()=>{ka(),xr=(e,t)=>{(typeof Ie.trace>"u"?!Ie.wasm.trace:!Ie.trace)||console.timeStamp(`${e}::ORT::${t}`)},ci=(e,t)=>{var n;let r=((n=new Error().stack)==null?void 0:n.split(/\r\n|\r|\n/g))||[],i=!1;for(let a=0;a<r.length;a++){if(i&&!r[a].includes("TRACE_FUNC")){let s=`FUNC_${e}::${r[a].trim().split(" ")[1]}`;t&&(s+=`::${t}`),xr("CPU",s);return}r[a].includes("TRACE_FUNC")&&(i=!0)}},Ke=e=>{(typeof Ie.trace>"u"?!Ie.wasm.trace:!Ie.trace)||ci("BEGIN",e)},qe=e=>{(typeof Ie.trace>"u"?!Ie.wasm.trace:!Ie.trace)||ci("END",e)},bt=e=>{(typeof Ie.trace>"u"?!Ie.wasm.trace:!Ie.trace)||console.time(`ORT::${e}`)},$t=e=>{(typeof Ie.trace>"u"?!Ie.wasm.trace:!Ie.trace)||console.timeEnd(`ORT::${e}`)}}),Ua,sm=q(()=>{Ta(),Da(),Pa(),Ua=class Ff{constructor(t){this.handler=t}async run(t,r,i){Ke(),bt("InferenceSession.run");let n={},a={};if(typeof t!="object"||t===null||t instanceof Te||Array.isArray(t))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let s=!0;if(typeof r=="object"){if(r===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(r instanceof Te)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(r)){if(r.length===0)throw new TypeError("'fetches' cannot be an empty array.");s=!1;for(let d of r){if(typeof d!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(d)===-1)throw new RangeError(`'fetches' contains invalid output name: ${d}.`);n[d]=null}if(typeof i=="object"&&i!==null)a=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else{let d=!1,h=Object.getOwnPropertyNames(r);for(let c of this.outputNames)if(h.indexOf(c)!==-1){let m=r[c];(m===null||m instanceof Te)&&(d=!0,s=!1,n[c]=m)}if(d){if(typeof i=="object"&&i!==null)a=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else a=r}}else if(typeof r<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let d of this.inputNames)if(typeof t[d]>"u")throw new Error(`input '${d}' is missing in 'feeds'.`);if(s)for(let d of this.outputNames)n[d]=null;let u=await this.handler.run(t,n,a),l={};for(let d in u)if(Object.hasOwnProperty.call(u,d)){let h=u[d];h instanceof Te?l[d]=h:l[d]=new Te(h.type,h.data,h.dims)}return $t("InferenceSession.run"),qe(),l}async release(){return this.handler.dispose()}static async create(t,r,i,n){Ke(),bt("InferenceSession.create");let a,s={};if(typeof t=="string"){if(a=t,typeof r=="object"&&r!==null)s=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof Uint8Array){if(a=t,typeof r=="object"&&r!==null)s=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&t instanceof SharedArrayBuffer){let h=t,c=0,m=t.byteLength;if(typeof r=="object"&&r!==null)s=r;else if(typeof r=="number"){if(c=r,!Number.isSafeInteger(c))throw new RangeError("'byteOffset' must be an integer.");if(c<0||c>=h.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${h.byteLength}).`);if(m=t.byteLength-c,typeof i=="number"){if(m=i,!Number.isSafeInteger(m))throw new RangeError("'byteLength' must be an integer.");if(m<=0||c+m>h.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${h.byteLength-c}].`);if(typeof n=="object"&&n!==null)s=n;else if(typeof n<"u")throw new TypeError("'options' must be an object.")}else if(typeof i<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof r<"u")throw new TypeError("'options' must be an object.");a=new Uint8Array(h,c,m)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[u,l]=await xa(s),d=await u.createInferenceSessionHandler(a,l);return $t("InferenceSession.create"),qe(),new Ff(d)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}get inputMetadata(){return this.handler.inputMetadata}get outputMetadata(){return this.handler.outputMetadata}}}),Xt,om=q(()=>{sm(),Xt=Ua}),um=q(()=>{}),lm=q(()=>{}),dm=q(()=>{}),pm=q(()=>{}),cm={};Ut(cm,{InferenceSession:()=>Xt,TRACE:()=>xr,TRACE_EVENT_BEGIN:()=>bt,TRACE_EVENT_END:()=>$t,TRACE_FUNC_BEGIN:()=>Ke,TRACE_FUNC_END:()=>qe,Tensor:()=>Te,env:()=>me,registerBackend:()=>qt});var Pe=q(()=>{Jf(),tm(),om(),Da(),um(),lm(),Pa(),dm(),pm()}),hi=q(()=>{}),qa={};Ut(qa,{default:()=>La});var fi,mi,La,hm=q(()=>{var e;vc(),vt(),$i(),fi="ort-wasm-proxy-worker",mi=((e=globalThis.self)==null?void 0:e.name)===fi,mi&&(self.onmessage=t=>{let{type:r,in:i}=t.data;try{switch(r){case"init-wasm":Ti(i.wasm).then(()=>{Nn(i).then(()=>{postMessage({type:r})},n=>{postMessage({type:r,err:n})})},n=>{postMessage({type:r,err:n})});break;case"init-ep":{let{epName:n,env:a}=i;Dn(a,n).then(()=>{postMessage({type:r})},s=>{postMessage({type:r,err:s})});break}case"copy-from":{let{buffer:n}=i,a=Wr(n);postMessage({type:r,out:a});break}case"create":{let{model:n,options:a}=i;Un(n,a).then(s=>{postMessage({type:r,out:s})},s=>{postMessage({type:r,err:s})});break}case"release":qn(i),postMessage({type:r});break;case"run":{let{sessionId:n,inputIndices:a,inputs:s,outputIndices:u,options:l}=i;Wn(n,a,s,u,new Array(u.length).fill(null),l).then(d=>{d.some(h=>h[3]!=="cpu")?postMessage({type:r,err:"Proxy does not support non-cpu tensor location."}):postMessage({type:r,out:d},Gn([...s,...d]))},d=>{postMessage({type:r,err:d})});break}case"end-profiling":Vn(i),postMessage({type:r});break;default:}}catch(n){postMessage({type:r,err:n})}}),La=mi?null:t=>new Worker(t??Be,{type:"module",name:fi})}),Wa={};Ut(Wa,{default:()=>Ga});async function Va(e={}){var Vf,Gf;var t=e,r=!!globalThis.window,i=!!globalThis.WorkerGlobalScope,n=i&&((Vf=self.name)==null?void 0:Vf.startsWith("em-pthread"));t.mountExternalData=(o,p)=>{o.startsWith("./")&&(o=o.substring(2)),(t.Zc||(t.Zc=new Map)).set(o,p)},t.unmountExternalData=()=>{delete t.Zc},globalThis.SharedArrayBuffer??new WebAssembly.Memory({initial:0,maximum:0,ae:!0}).buffer.constructor;let a=o=>async(...p)=>{var g;try{if(t.$c)throw Error("Session already started");let f=t.$c={Nd:p[0],errors:[]},v=await o(...p);if(t.$c!==f)throw Error("Session mismatch");(g=t.gd)==null||g.flush();let S=f.errors;if(0<S.length){let z=await Promise.all(S);if(z=z.filter(B=>B),0<z.length)throw Error(z.join(`
`))}return v}finally{t.$c=null}};t.jsepInit=(o,p)=>{if(o==="webgpu"){[t.gd,t.Dd,t.Hd,t.jd,t.Gd,t.ac,t.Id,t.Kd,t.Ed,t.Fd,t.Jd]=p;let g=t.gd;t.jsepRegisterBuffer=(f,v,S,z)=>g.registerBuffer(f,v,S,z),t.jsepGetBuffer=f=>g.getBuffer(f),t.jsepCreateDownloader=(f,v,S)=>g.createDownloader(f,v,S),t.jsepOnCreateSession=f=>{g.onCreateSession(f)},t.jsepOnReleaseSession=f=>{g.onReleaseSession(f)},t.jsepOnRunStart=f=>g.onRunStart(f),t.Ld=(f,v)=>{g.upload(f,v)}}else if(o==="webnn"){let g=p[0];[t.Zd,t.vd,t.webnnEnsureTensor,t.xd,t.webnnDownloadTensor,t.Yd,t.webnnEnableTraceEvent]=p.slice(1),t.webnnReleaseTensorId=t.vd,t.webnnUploadTensor=t.xd,t.webnnRegisterMLContext=t.Yd,t.webnnOnRunStart=f=>g.onRunStart(f),t.webnnOnRunEnd=g.onRunEnd.bind(g),t.webnnOnReleaseSession=f=>{g.onReleaseSession(f)},t.webnnCreateMLTensorDownloader=(f,v)=>g.createMLTensorDownloader(f,v),t.webnnRegisterMLTensor=(f,v,S,z)=>g.registerMLTensor(f,v,S,z),t.webnnCreateMLContext=f=>g.createMLContext(f),t.webnnRegisterMLConstant=(f,v,S,z,B,W)=>g.registerMLConstant(f,v,S,z,B,t.Zc,W),t.webnnRegisterGraphInput=g.registerGraphInput.bind(g),t.webnnIsGraphInput=g.isGraphInput.bind(g),t.webnnRegisterGraphOutput=g.registerGraphOutput.bind(g),t.webnnIsGraphOutput=g.isGraphOutput.bind(g),t.webnnCreateTemporaryTensor=g.createTemporaryTensor.bind(g),t.webnnIsGraphInputOutputTypeSupported=g.isGraphInputOutputTypeSupported.bind(g)}};let s=()=>{let o=p=>(...g)=>{let f=Xe;return g=p(...g),Xe!=f?new Promise((v,S)=>{la={resolve:v,reject:S}}):g};(()=>{for(let p of["_OrtAppendExecutionProvider","_OrtCreateSession","_OrtRun","_OrtRunWithBinding","_OrtBindInput"])t[p]=o(t[p])})(),a!==void 0&&(t._OrtRun=a(t._OrtRun),t._OrtRunWithBinding=a(t._OrtRunWithBinding)),s=void 0};t.asyncInit=()=>{s==null||s()};var u,l,d=(o,p)=>{throw p},h=self.location.href,c="";if(r||i){try{c=new URL(".",h).href}catch{}i&&(l=o=>{var p=new XMLHttpRequest;return p.open("GET",o,!1),p.responseType="arraybuffer",p.send(null),new Uint8Array(p.response)}),u=async o=>{if(A(o))return new Promise((g,f)=>{var v=new XMLHttpRequest;v.open("GET",o,!0),v.responseType="arraybuffer",v.onload=()=>{v.status==200||v.status==0&&v.response?g(v.response):f(v.status)},v.onerror=f,v.send(null)});var p=await fetch(o,{credentials:"same-origin"});if(p.ok)return p.arrayBuffer();throw Error(p.status+" : "+p.url)}}var m,y,_,w,T,$,b=console.log.bind(console),I=console.error.bind(console),k=b,E=I,C=!1,A=o=>o.startsWith("file://");function x(){mt.buffer!=D.buffer&&U()}if(n){let o=function(p){try{var g=p.data,f=g.Uc;if(f==="load"){let v=[];self.onmessage=S=>v.push(S),$=()=>{postMessage({Uc:"loaded"});for(let S of v)o(S);self.onmessage=o};for(let S of g.Ad)t[S]&&!t[S].proxy||(t[S]=(...z)=>{postMessage({Uc:"callHandler",zd:S,args:z})},S=="print"&&(k=t[S]),S=="printErr"&&(E=t[S]));mt=g.Vd,U(),y=g.Wd,pt(),si()}else if(f==="run"){(function(v){var S=(x(),j)[v+52>>>2>>>0];v=(x(),j)[v+56>>>2>>>0],Yh(S,S-v),se(S)})(g.Tc),fa(g.Tc,0,0,1,0,0),Xc(),sa(g.Tc),N||(Hh(),N=!0);try{Xg(g.Pd,g.dd)}catch(v){if(v!="unwind")throw v}}else g.target!=="setimmediate"&&(f==="checkMailbox"?N&&Jr():f&&(E(`worker: received unknown command ${f}`),E(g)))}catch(v){throw Fh(),v}};var N=!1;self.onunhandledrejection=p=>{throw p.reason||p},self.onmessage=o}var D,H,G,Q,M,j,F,X,le,L,ge,P=!1;function U(){var o=mt.buffer;t.HEAP8=D=new Int8Array(o),G=new Int16Array(o),t.HEAPU8=H=new Uint8Array(o),Q=new Uint16Array(o),t.HEAP32=M=new Int32Array(o),t.HEAPU32=j=new Uint32Array(o),F=new Float32Array(o),X=new Float64Array(o),le=new BigInt64Array(o),L=new BigUint64Array(o)}function J(){P=!0,n?$():nt.tb()}function ee(o){throw E(o="Aborted("+o+")"),C=!0,o=new WebAssembly.RuntimeError(o+". Build with -sASSERTIONS for more info."),T==null||T(o),o}function $e(){return{a:{ma:$y,hb:by,g:Jg,J:e0,f:t0,o:r0,h:i0,ha:n0,b:a0,T:s0,Ia:nh,n:o0,_:uh,Ya:lh,Ea:dh,Ga:ph,Za:ch,Wa:hh,Pa:fh,Va:mh,ka:gh,Fa:yh,Ca:_h,Xa:wh,Da:bh,cb:u0,ea:l0,xa:d0,va:c0,da:f0,O:m0,H:g0,wa:y0,Z:T0,ya:S0,Sa:k0,Aa:E0,Ja:z0,ta:C0,fa:A0,Ra:sa,$a:O0,R:N0,s:L0,c:na,ib:W0,y:V0,M:G0,D:H0,m:F0,t:Eh,jb:j0,I:K0,S:Q0,j:Z0,v:Y0,r:X0,l:J0,Ma:ey,Na:ty,Oa:ry,Ka:Oh,La:Mh,ua:Bh,eb:ny,bb:sy,u:oy,aa:uy,ga:ly,ab:ay,V:dy,_a:py,Ba:cy,F:iy,U:hy,la:ni,za:my,gb:fy,fb:gy,Ta:Ph,Ua:Uh,Ha:gr,$:qh,ja:Lh,Qa:Wh,ia:Vh,lb:n_,na:Yy,mb:i_,oa:Zy,G:Ly,d:Sy,q:xy,w:vy,B:Ry,pb:jy,K:Py,x:Iy,pa:Ky,X:Xy,ba:Fy,nb:r_,ob:t_,ra:Wy,qa:Hy,qb:Vy,N:Uy,Y:Qy,e:ky,A:Ey,k:Ty,kb:a_,p:Cy,z:Ay,C:zy,E:Oy,L:Ny,rb:qy,Q:Jy,ca:Dy,W:e_,sb:By,sa:My,P:Gy,i:_y,a:mt,db:De}}}async function pt(){function o(f,v){var S=nt=f.exports;f={};for(let[z,B]of Object.entries(S))typeof B=="function"?(S=M0(B),f[z]=S):f[z]=B;return nt=f,nt=(function(){var z=nt,B=V=>ae=>V(ae)>>>0,W=V=>()=>V()>>>0;return(z=Object.assign({},z)).ub=B(z.ub),z.Yb=W(z.Yb),z._b=B(z._b),z.mc=B(z.mc),z.nc=W(z.nc),z.rc=B(z.rc),z})(),Zc.push(nt.$b),Gh=(f=nt).ub,Hh=f.vb,t._OrtInit=f.wb,t._OrtGetLastError=f.xb,t._OrtCreateSessionOptions=f.yb,t._OrtAppendExecutionProvider=f.zb,t._OrtAddFreeDimensionOverride=f.Ab,t._OrtAddSessionConfigEntry=f.Bb,t._OrtReleaseSessionOptions=f.Cb,t._OrtCreateSession=f.Db,t._OrtReleaseSession=f.Eb,t._OrtGetInputOutputCount=f.Fb,t._OrtGetInputOutputMetadata=f.Gb,t._OrtFree=f.Hb,t._OrtCreateTensor=f.Ib,t._OrtGetTensorData=f.Jb,t._OrtReleaseTensor=f.Kb,t._OrtCreateRunOptions=f.Lb,t._OrtAddRunConfigEntry=f.Mb,t._OrtReleaseRunOptions=f.Nb,t._OrtCreateBinding=f.Ob,t._OrtBindInput=f.Pb,t._OrtBindOutput=f.Qb,t._OrtClearBoundOutputs=f.Rb,t._OrtReleaseBinding=f.Sb,t._OrtRunWithBinding=f.Tb,t._OrtRun=f.Ub,t._OrtEndProfiling=f.Vb,t._JsepOutput=f.Wb,t._JsepGetNodeName=f.Xb,ai=f.Yb,Je=t._free=f.Zb,wr=t._malloc=f._b,fa=f.bc,Fh=f.cc,jh=f.dc,Kh=f.ec,ma=f.fc,Qh=f.gc,Zh=f.hc,ue=f.ic,br=f.jc,Yh=f.kc,se=f.lc,ga=f.mc,oe=f.nc,Xh=f.oc,ya=f.pc,Jh=f.qc,ef=f.rc,tf=f.sc,_a=f.tc,rf=f.uc,nf=f.vc,af=f.wc,sf=f.xc,of=f.yc,uf=f.zc,lf=f.Ac,df=f.Bc,pf=f.Cc,cf=f.Dc,hf=f.Ec,ff=f.Fc,mf=f.Gc,gf=f.Hc,yf=f.Ic,_f=f.Jc,wf=f.Kc,bf=f.Lc,$f=f.Mc,vf=f.Nc,xf=f.Oc,Tf=f.Pc,Sf=f.Rc,kf=f.Sc,If=f.bd,Ef=f.cd,zf=f.hd,Cf=f.kd,Af=f.ld,Of=f.md,Mf=f.nd,Bf=f.od,Rf=f.pd,Nf=f.qd,Df=f.rd,Pf=f.wd,Uf=f.Rd,qf=f.Sd,Lf=f.Td,Wf=f.Ud,y=v,nt}var p,g=$e();return t.instantiateWasm?new Promise(f=>{t.instantiateWasm(g,(v,S)=>{f(o(v,S))})}):n?o(new WebAssembly.Instance(y,$e()),y):(ge??(ge=t.locateFile?t.locateFile?t.locateFile("ort-wasm-simd-threaded.jsep.wasm",c):c+"ort-wasm-simd-threaded.jsep.wasm":new URL("/MusicQuill/assets/ort-wasm-simd-threaded.jsep-CVw3nYo7.wasm",self.location.href).href),p=await(async function(f){var v=ge;if(!m&&!A(v))try{var S=fetch(v,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(S,f)}catch(z){E(`wasm streaming compile failed: ${z}`),E("falling back to ArrayBuffer instantiation")}return(async function(z,B){try{var W=await(async function(V){if(!m)try{var ae=await u(V);return new Uint8Array(ae)}catch{}if(V==ge&&m)V=new Uint8Array(m);else{if(!l)throw"both async and sync fetching of the wasm failed";V=l(V)}return V})(z);return await WebAssembly.instantiate(W,B)}catch(V){E(`failed to asynchronously prepare wasm: ${V}`),ee(V)}})(v,f)})(g),o(p.instance,p.module))}class ct{constructor(p){Hf(this,"name","ExitStatus");this.message=`Program terminated with exit(${p})`,this.status=p}}var mr=o=>{o.terminate(),o.onmessage=()=>{}},jr=[],Ne=0,Oe=null,ht=o=>{ft.length==0&&(eh(),Jc(ft[0]));var p=ft.pop();if(!p)return 6;yr.push(p),Rt[o.Tc]=p,p.Tc=o.Tc;var g={Uc:"run",Pd:o.Od,dd:o.dd,Tc:o.Tc};return p.postMessage(g,o.ud),0},we=0,ie=(o,p,...g)=>{var f,v=16*g.length,S=oe(),z=ga(v),B=z>>>3;for(f of g)typeof f=="bigint"?((x(),le)[B++>>>0]=1n,(x(),le)[B++>>>0]=f):((x(),le)[B++>>>0]=0n,(x(),X)[B++>>>0]=f);return o=jh(o,0,v,z,p),se(S),o};function De(o){if(n)return ie(0,1,o);if(_=o,!(0<we)){for(var p of yr)mr(p);for(p of ft)mr(p);ft=[],yr=[],Rt={},C=!0}d(0,new ct(o))}function Kr(o){if(n)return ie(1,0,o);gr(o)}var gr=o=>{if(_=o,n)throw Kr(o),"unwind";De(o)},ft=[],yr=[],Zc=[],Rt={},Yc=o=>{var p=o.Tc;delete Rt[p],ft.push(o),yr.splice(yr.indexOf(o),1),o.Tc=0,Kh(p)};function Xc(){Zc.forEach(o=>o())}var Jc=o=>new Promise(p=>{o.onmessage=v=>{var S=v.data;if(v=S.Uc,S.ad&&S.ad!=ai()){var z=Rt[S.ad];z?z.postMessage(S,S.ud):E(`Internal error! Worker sent a message "${v}" to target pthread ${S.ad}, but that thread no longer exists!`)}else v==="checkMailbox"?Jr():v==="spawnThread"?ht(S):v==="cleanupThread"?Xr(()=>{Yc(Rt[S.Qd])}):v==="loaded"?(o.loaded=!0,p(o)):S.target==="setimmediate"?o.postMessage(S):v==="uncaughtException"?o.onerror(S.error):v==="callHandler"?t[S.zd](...S.args):v&&E(`worker sent an unknown command ${v}`)},o.onerror=v=>{throw E(`worker sent an error! ${v.filename}:${v.lineno}: ${v.message}`),v};var g,f=[];for(g of[])t.propertyIsEnumerable(g)&&f.push(g);o.postMessage({Uc:"load",Ad:f,Vd:mt,Wd:y})});function eh(){var o=new Worker((()=>{let p=URL;return self.location.href>"file:"&&self.location.href<"file;"?new p("ort.bundle.min.mjs",self.location.href):new URL(self.location.href)})(),{type:"module",workerData:"em-pthread",name:"em-pthread"});ft.push(o)}var mt,Xg=(o,p)=>{we=0,o=_a(o,p),0<we?_=o:ma(o)},Qr=[],Zr=0;function Jg(o){var p=new ea(o>>>=0);return(x(),D)[p.Vc+12>>>0]==0&&(th(p,!0),Zr--),rh(p,!1),Qr.push(p),ef(o)}var Ft=0,e0=()=>{ue(0,0);var o=Qr.pop();Xh(o.ed),Ft=0};function th(o,p){p=p?1:0,(x(),D)[o.Vc+12>>>0]=p}function rh(o,p){p=p?1:0,(x(),D)[o.Vc+13>>>0]=p}class ea{constructor(p){this.ed=p,this.Vc=p-24}}var ta=o=>{var p=Ft;if(!p)return br(0),0;var g=new ea(p);(x(),j)[g.Vc+16>>>2>>>0]=p;var f=(x(),j)[g.Vc+4>>>2>>>0];if(!f)return br(0),p;for(var v of o){if(v===0||v===f)break;if(Jh(v,f,g.Vc+16))return br(v),p}return br(f),p};function t0(){return ta([])}function r0(o){return ta([o>>>0])}function i0(o,p,g,f){return ta([o>>>0,p>>>0,g>>>0,f>>>0])}var n0=()=>{var o=Qr.pop();o||ee("no exception to throw");var p=o.ed;throw(x(),D)[o.Vc+13>>>0]==0&&(Qr.push(o),rh(o,!0),th(o,!1),Zr++),ya(p),Ft=p};function a0(o,p,g){var f=new ea(o>>>=0);throw p>>>=0,g>>>=0,(x(),j)[f.Vc+16>>>2>>>0]=0,(x(),j)[f.Vc+4>>>2>>>0]=p,(x(),j)[f.Vc+8>>>2>>>0]=g,ya(o),Zr++,Ft=o}var s0=()=>Zr;function ih(o,p,g,f){return n?ie(2,1,o,p,g,f):nh(o,p,g,f)}function nh(o,p,g,f){if(o>>>=0,p>>>=0,g>>>=0,f>>>=0,!globalThis.SharedArrayBuffer)return 6;var v=[];return n&&v.length===0?ih(o,p,g,f):(o={Od:g,Tc:o,dd:f,ud:v},n?(o.Uc="spawnThread",postMessage(o,v),0):ht(o))}function o0(o){throw Ft||(Ft=o>>>0),Ft}var ah=globalThis.TextDecoder&&new TextDecoder,sh=(o,p,g,f)=>{if(g=p+g,f)return g;for(;o[p]&&!(p>=g);)++p;return p},oh=(o,p=0,g,f)=>{if(16<(g=sh(o,p>>>=0,g,f))-p&&o.buffer&&ah)return ah.decode(o.buffer instanceof ArrayBuffer?o.subarray(p,g):o.slice(p,g));for(f="";p<g;){var v=o[p++];if(128&v){var S=63&o[p++];if((224&v)==192)f+=String.fromCharCode((31&v)<<6|S);else{var z=63&o[p++];65536>(v=(240&v)==224?(15&v)<<12|S<<6|z:(7&v)<<18|S<<12|z<<6|63&o[p++])?f+=String.fromCharCode(v):(v-=65536,f+=String.fromCharCode(55296|v>>10,56320|1023&v))}}else f+=String.fromCharCode(v)}return f},Se=(o,p,g)=>(o>>>=0)?oh((x(),H),o,p,g):"";function uh(o,p,g){return n?ie(3,1,o,p,g):0}function lh(o,p){if(n)return ie(4,1,o,p)}function dh(o,p){if(n)return ie(5,1,o,p)}function ph(o,p,g){if(n)return ie(6,1,o,p,g)}function ch(o,p,g){return n?ie(7,1,o,p,g):0}function hh(o,p){if(n)return ie(8,1,o,p)}function fh(o,p,g){if(n)return ie(9,1,o,p,g)}function mh(o,p,g,f){if(n)return ie(10,1,o,p,g,f)}function gh(o,p,g,f){if(n)return ie(11,1,o,p,g,f)}function yh(o,p,g,f){if(n)return ie(12,1,o,p,g,f)}function _h(o){if(n)return ie(13,1,o)}function wh(o,p){if(n)return ie(14,1,o,p)}function bh(o,p,g){if(n)return ie(15,1,o,p,g)}var u0=()=>ee(""),Ye=o=>{o>>>=0;for(var p="";;){var g=(x(),H)[o++>>>0];if(!g)return p;p+=String.fromCharCode(g)}},ra={},ia={},jt=class extends Error{constructor(o){super(o),this.name="BindingError"}};function it(o,p,g={}){return(function(f,v,S={}){var z=v.name;if(!f)throw new jt(`type "${z}" must have a positive integer typeid pointer`);if(ia.hasOwnProperty(f)){if(S.Bd)return;throw new jt(`Cannot register type '${z}' twice`)}ia[f]=v,ra.hasOwnProperty(f)&&(v=ra[f],delete ra[f],v.forEach(B=>B()))})(o,p,g)}var $h=(o,p,g)=>{switch(p){case 1:return g?f=>(x(),D)[f>>>0]:f=>(x(),H)[f>>>0];case 2:return g?f=>(x(),G)[f>>>1>>>0]:f=>(x(),Q)[f>>>1>>>0];case 4:return g?f=>(x(),M)[f>>>2>>>0]:f=>(x(),j)[f>>>2>>>0];case 8:return g?f=>(x(),le)[f>>>3>>>0]:f=>(x(),L)[f>>>3>>>0];default:throw new TypeError(`invalid integer width (${p}): ${o}`)}};function l0(o,p,g,f,v){o>>>=0,g>>>=0,p=Ye(p>>>0);let S=z=>z;if(f=f===0n){let z=8*g;S=B=>BigInt.asUintN(z,B),v=S(v)}it(o,{name:p,Qc:S,Xc:(z,B)=>(typeof B=="number"&&(B=BigInt(B)),B),Wc:$h(p,g,!f),Yc:null})}function d0(o,p,g,f){it(o>>>=0,{name:p=Ye(p>>>0),Qc:function(v){return!!v},Xc:function(v,S){return S?g:f},Wc:function(v){return this.Qc((x(),H)[v>>>0])},Yc:null})}var vh=[],Nt=[0,1,,1,null,1,!0,1,!1,1];function na(o){9<(o>>>=0)&&--Nt[o+1]==0&&(Nt[o]=void 0,vh.push(o))}var Ue=o=>{if(!o)throw new jt(`Cannot use deleted val. handle = ${o}`);return Nt[o]},je=o=>{switch(o){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:let p=vh.pop()||Nt.length;return Nt[p]=o,Nt[p+1]=1,p}};function aa(o){return this.Qc((x(),j)[o>>>2>>>0])}var p0={name:"emscripten::val",Qc:o=>{var p=Ue(o);return na(o),p},Xc:(o,p)=>je(p),Wc:aa,Yc:null};function c0(o){return it(o>>>0,p0)}var h0=(o,p)=>{switch(p){case 4:return function(g){return this.Qc((x(),F)[g>>>2>>>0])};case 8:return function(g){return this.Qc((x(),X)[g>>>3>>>0])};default:throw new TypeError(`invalid float width (${p}): ${o}`)}};function f0(o,p,g){g>>>=0,it(o>>>=0,{name:p=Ye(p>>>0),Qc:f=>f,Xc:(f,v)=>v,Wc:h0(p,g),Yc:null})}function m0(o,p,g,f,v){o>>>=0,g>>>=0,p=Ye(p>>>0);let S=B=>B;if(f===0){var z=32-8*g;S=B=>B<<z>>>z,v=S(v)}it(o,{name:p,Qc:S,Xc:(B,W)=>W,Wc:$h(p,g,f!==0),Yc:null})}function g0(o,p,g){function f(S){var z=(x(),j)[S>>>2>>>0];return S=(x(),j)[S+4>>>2>>>0],new v((x(),D).buffer,S,z)}var v=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array][p];it(o>>>=0,{name:g=Ye(g>>>0),Qc:f,Wc:f},{Bd:!0})}var gt=(o,p,g)=>{var f=(x(),H);if(p>>>=0,0<g){var v=p;g=p+g-1;for(var S=0;S<o.length;++S){var z=o.codePointAt(S);if(127>=z){if(p>=g)break;f[p++>>>0]=z}else if(2047>=z){if(p+1>=g)break;f[p++>>>0]=192|z>>6,f[p++>>>0]=128|63&z}else if(65535>=z){if(p+2>=g)break;f[p++>>>0]=224|z>>12,f[p++>>>0]=128|z>>6&63,f[p++>>>0]=128|63&z}else{if(p+3>=g)break;f[p++>>>0]=240|z>>18,f[p++>>>0]=128|z>>12&63,f[p++>>>0]=128|z>>6&63,f[p++>>>0]=128|63&z,S++}}f[p>>>0]=0,o=p-v}else o=0;return o},Yr=o=>{for(var p=0,g=0;g<o.length;++g){var f=o.charCodeAt(g);127>=f?p++:2047>=f?p+=2:55296<=f&&57343>=f?(p+=4,++g):p+=3}return p};function y0(o,p){it(o>>>=0,{name:p=Ye(p>>>0),Qc(g){var f=(x(),j)[g>>>2>>>0];return f=Se(g+4,f,!0),Je(g),f},Xc(g,f){f instanceof ArrayBuffer&&(f=new Uint8Array(f));var v=typeof f=="string";if(!(v||ArrayBuffer.isView(f)&&f.BYTES_PER_ELEMENT==1))throw new jt("Cannot pass non-string to std::string");var S=v?Yr(f):f.length,z=wr(4+S+1),B=z+4;return(x(),j)[z>>>2>>>0]=S,v?gt(f,B,S+1):(x(),H).set(f,B>>>0),g!==null&&g.push(Je,z),z},Wc:aa,Yc(g){Je(g)}})}var xh=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,_0=(o,p,g)=>{if(o>>>=1,16<(p=sh((x(),Q),o,p/2,g))-o&&xh)return xh.decode((x(),Q).slice(o,p));for(g="";o<p;++o){var f=(x(),Q)[o>>>0];g+=String.fromCharCode(f)}return g},w0=(o,p,g)=>{if(g??(g=2147483647),2>g)return 0;var f=p;g=(g-=2)<2*o.length?g/2:o.length;for(var v=0;v<g;++v){var S=o.charCodeAt(v);(x(),G)[p>>>1>>>0]=S,p+=2}return(x(),G)[p>>>1>>>0]=0,p-f},b0=o=>2*o.length,$0=(o,p,g)=>{var f="";o>>>=2;for(var v=0;!(v>=p/4);v++){var S=(x(),j)[o+v>>>0];if(!S&&!g)break;f+=String.fromCodePoint(S)}return f},v0=(o,p,g)=>{if(p>>>=0,g??(g=2147483647),4>g)return 0;var f=p;g=f+g-4;for(var v=0;v<o.length;++v){var S=o.codePointAt(v);if(65535<S&&v++,(x(),M)[p>>>2>>>0]=S,(p+=4)+4>g)break}return(x(),M)[p>>>2>>>0]=0,p-f},x0=o=>{for(var p=0,g=0;g<o.length;++g)65535<o.codePointAt(g)&&g++,p+=4;return p};function T0(o,p,g){if(o>>>=0,p>>>=0,g=Ye(g>>>=0),p===2)var f=_0,v=w0,S=b0;else f=$0,v=v0,S=x0;it(o,{name:g,Qc:z=>{var B=(x(),j)[z>>>2>>>0];return B=f(z+4,B*p,!0),Je(z),B},Xc:(z,B)=>{if(typeof B!="string")throw new jt(`Cannot pass non-string to C++ string type ${g}`);var W=S(B),V=wr(4+W+p);return(x(),j)[V>>>2>>>0]=W/p,v(B,V+4,W+p),z!==null&&z.push(Je,V),V},Wc:aa,Yc(z){Je(z)}})}function S0(o,p){it(o>>>=0,{Cd:!0,name:p=Ye(p>>>0),Qc:()=>{},Xc:()=>{}})}function k0(o){fa(o>>>0,!i,1,!r,131072,!1),Xc()}var Xr=o=>{if(!C)try{if(o(),!(0<we))try{n?ai()&&ma(_):gr(_)}catch(p){p instanceof ct||p=="unwind"||d(0,p)}}catch(p){p instanceof ct||p=="unwind"||d(0,p)}},I0=!Atomics.waitAsync||((Gf=globalThis.navigator)==null?void 0:Gf.userAgent)&&91>Number((navigator.userAgent.match(/Chrom(e|ium)\/([0-9]+)\./)||[])[2]);function sa(o){o>>>=0,I0||(Atomics.waitAsync((x(),M),o>>>2,o).value.then(Jr),o+=128,Atomics.store((x(),M),o>>>2,1))}var Jr=()=>Xr(()=>{var o=ai();o&&(sa(o),Zh())});function E0(o,p){(o>>>=0)==p>>>0?setTimeout(Jr):n?postMessage({ad:o,Uc:"checkMailbox"}):(o=Rt[o])&&o.postMessage({Uc:"checkMailbox"})}var oa=[];function z0(o,p,g,f,v){for(p>>>=0,v>>>=0,oa.length=0,g=v>>>3,f=v+f>>>3;g<f;){var S;S=(x(),le)[g++>>>0]?(x(),le)[g++>>>0]:(x(),X)[g++>>>0],oa.push(S)}return(p?wa[p]:wy[o])(...oa)}var C0=()=>{we=0};function A0(o){o>>>=0,n?postMessage({Uc:"cleanupThread",Qd:o}):Yc(Rt[o])}function O0(o){}var ei=o=>{try{o()}catch(p){ee(p)}};function M0(o){var p=(...g)=>{ti.push(o);try{return o(...g)}finally{C||(ti.pop(),Xe&&yt===1&&ti.length===0&&(yt=0,we+=1,ei(qf),typeof Fibers<"u"&&Fibers.ce()))}};return kh.set(o,p),p}var yt=0,Xe=null,Th=0,ti=[],ua=new Map,Sh=new Map,kh=new Map,B0=0,la=null,R0=[],Ih=o=>(function(p){if(!C){if(yt===0){var g=!1,f=!1;p((v=0)=>{if(!C&&(Th=v,g=!0,f)){yt=2,ei(()=>Lf(Xe)),typeof MainLoop<"u"&&MainLoop.yd&&MainLoop.resume(),v=!1;try{var S=(function(){var W=(x(),M)[Xe+8>>>2>>>0];return W=Sh.get(W),W=kh.get(W),--we,W()})()}catch(W){S=W,v=!0}var z=!1;if(!Xe){var B=la;B&&(la=null,(v?B.reject:B.resolve)(S),z=!0)}if(v&&!z)throw S}}),f=!0,g||(yt=1,Xe=(function(){var v=wr(65548),S=v+12;if((x(),j)[v>>>2>>>0]=S,(x(),j)[v+4>>>2>>>0]=S+65536,S=ti[0],!ua.has(S)){var z=B0++;ua.set(S,z),Sh.set(z,S)}return S=ua.get(S),(x(),M)[v+8>>>2>>>0]=S,v})(),typeof MainLoop<"u"&&MainLoop.yd&&MainLoop.pause(),ei(()=>Uf(Xe)))}else yt===2?(yt=0,ei(Wf),Je(Xe),Xe=null,R0.forEach(Xr)):ee(`invalid state: ${yt}`);return Th}})(p=>{o().then(p)});function N0(o){return o>>>=0,Ih(async()=>{var p=await Ue(o);return je(p)})}var da=[],D0=o=>{var p=da.length;return da.push(o),p},P0=(o,p)=>{for(var g=Array(o),f=0;f<o;++f){var v=f,S=(x(),j)[p+4*f>>>2>>>0],z=ia[S];if(z===void 0)throw o=`parameter ${f}`,S=Gh(S),p=Ye(S),Je(S),new jt(`${o} has unknown type ${p}`);g[v]=z}return g},U0=(o,p,g)=>{var f=[];return o=o(f,g),f.length&&((x(),j)[p>>>2>>>0]=je(f)),o},q0={},ri=o=>{var p=q0[o];return p===void 0?Ye(o):p};function L0(o,p,g){var[f,...v]=P0(o,p>>>0);p=f.Xc.bind(f);var S=v.map(W=>W.Wc.bind(W));o--;var z={toValue:Ue};switch(o=S.map((W,V)=>{var ae=`argFromPtr${V}`;return z[ae]=W,`${ae}(args${V?"+"+8*V:""})`}),g){case 0:var B="toValue(handle)";break;case 2:B="new (toValue(handle))";break;case 3:B="";break;case 1:z.getStringOrSymbol=ri,B="toValue(handle)[getStringOrSymbol(methodName)]"}return B+=`(${o})`,f.Cd||(z.toReturnWire=p,z.emval_returnValue=U0,B=`return emval_returnValue(toReturnWire, destructorsRef, ${B})`),B=`return function (handle, methodName, destructorsRef, args) {
  ${B}
  }`,g=new Function(Object.keys(z),B)(...Object.values(z)),B=`methodCaller<(${v.map(W=>W.name)}) => ${f.name}>`,D0(Object.defineProperty(g,"name",{value:B}))}function W0(o,p){return p>>>=0,(o=Ue(o>>>0))==Ue(p)}function V0(o){return(o>>>=0)?(o=ri(o),je(globalThis[o])):je(globalThis)}function G0(o){return o=ri(o>>>0),je(t[o])}function H0(o,p){return p>>>=0,o=Ue(o>>>0),p=Ue(p),je(o[p])}function F0(o){9<(o>>>=0)&&(Nt[o+1]+=1)}function Eh(o,p,g,f,v){return da[o>>>0](p>>>0,g>>>0,f>>>0,v>>>0)}function j0(o,p,g,f,v){return Eh(o>>>0,p>>>0,g>>>0,f>>>0,v>>>0)}function K0(){return je([])}function Q0(o){o=Ue(o>>>0);for(var p=Array(o.length),g=0;g<o.length;g++)p[g]=o[g];return je(p)}function Z0(o){return je(ri(o>>>0))}function Y0(){return je({})}function X0(o){for(var p=Ue(o>>>=0);p.length;){var g=p.pop();p.pop()(g)}na(o)}function J0(o,p,g){p>>>=0,g>>>=0,o=Ue(o>>>0),p=Ue(p),g=Ue(g),o[p]=g}function ey(o,p){o=-9007199254740992>o||9007199254740992<o?NaN:Number(o),p>>>=0,o=new Date(1e3*o),(x(),M)[p>>>2>>>0]=o.getUTCSeconds(),(x(),M)[p+4>>>2>>>0]=o.getUTCMinutes(),(x(),M)[p+8>>>2>>>0]=o.getUTCHours(),(x(),M)[p+12>>>2>>>0]=o.getUTCDate(),(x(),M)[p+16>>>2>>>0]=o.getUTCMonth(),(x(),M)[p+20>>>2>>>0]=o.getUTCFullYear()-1900,(x(),M)[p+24>>>2>>>0]=o.getUTCDay(),o=(o.getTime()-Date.UTC(o.getUTCFullYear(),0,1,0,0,0,0))/864e5|0,(x(),M)[p+28>>>2>>>0]=o}var zh=o=>o%4==0&&(o%100!=0||o%400==0),Ch=[0,31,60,91,121,152,182,213,244,274,305,335],Ah=[0,31,59,90,120,151,181,212,243,273,304,334];function ty(o,p){o=-9007199254740992>o||9007199254740992<o?NaN:Number(o),p>>>=0,o=new Date(1e3*o),(x(),M)[p>>>2>>>0]=o.getSeconds(),(x(),M)[p+4>>>2>>>0]=o.getMinutes(),(x(),M)[p+8>>>2>>>0]=o.getHours(),(x(),M)[p+12>>>2>>>0]=o.getDate(),(x(),M)[p+16>>>2>>>0]=o.getMonth(),(x(),M)[p+20>>>2>>>0]=o.getFullYear()-1900,(x(),M)[p+24>>>2>>>0]=o.getDay();var g=(zh(o.getFullYear())?Ch:Ah)[o.getMonth()]+o.getDate()-1|0;(x(),M)[p+28>>>2>>>0]=g,(x(),M)[p+36>>>2>>>0]=-60*o.getTimezoneOffset(),g=new Date(o.getFullYear(),6,1).getTimezoneOffset();var f=new Date(o.getFullYear(),0,1).getTimezoneOffset();o=0|(g!=f&&o.getTimezoneOffset()==Math.min(f,g)),(x(),M)[p+32>>>2>>>0]=o}function ry(o){o>>>=0;var p=new Date((x(),M)[o+20>>>2>>>0]+1900,(x(),M)[o+16>>>2>>>0],(x(),M)[o+12>>>2>>>0],(x(),M)[o+8>>>2>>>0],(x(),M)[o+4>>>2>>>0],(x(),M)[o>>>2>>>0],0),g=(x(),M)[o+32>>>2>>>0],f=p.getTimezoneOffset(),v=new Date(p.getFullYear(),6,1).getTimezoneOffset(),S=new Date(p.getFullYear(),0,1).getTimezoneOffset(),z=Math.min(S,v);return 0>g?(x(),M)[o+32>>>2>>>0]=+(v!=S&&z==f):0<g!=(z==f)&&(v=Math.max(S,v),p.setTime(p.getTime()+6e4*((0<g?z:v)-f))),(x(),M)[o+24>>>2>>>0]=p.getDay(),g=(zh(p.getFullYear())?Ch:Ah)[p.getMonth()]+p.getDate()-1|0,(x(),M)[o+28>>>2>>>0]=g,(x(),M)[o>>>2>>>0]=p.getSeconds(),(x(),M)[o+4>>>2>>>0]=p.getMinutes(),(x(),M)[o+8>>>2>>>0]=p.getHours(),(x(),M)[o+12>>>2>>>0]=p.getDate(),(x(),M)[o+16>>>2>>>0]=p.getMonth(),(x(),M)[o+20>>>2>>>0]=p.getYear(),o=p.getTime(),BigInt(isNaN(o)?-1:o/1e3)}function Oh(o,p,g,f,v,S,z){return n?ie(16,1,o,p,g,f,v,S,z):-52}function Mh(o,p,g,f,v,S){if(n)return ie(17,1,o,p,g,f,v,S)}var _r={},iy=()=>performance.timeOrigin+performance.now();function Bh(o,p){if(n)return ie(18,1,o,p);if(_r[o]&&(clearTimeout(_r[o].id),delete _r[o]),!p)return 0;var g=setTimeout(()=>{delete _r[o],Xr(()=>Qh(o,performance.timeOrigin+performance.now()))},p);return _r[o]={id:g,be:p},0}function ny(o,p,g,f){o>>>=0,p>>>=0,g>>>=0,f>>>=0;var v=new Date().getFullYear(),S=new Date(v,0,1).getTimezoneOffset();v=new Date(v,6,1).getTimezoneOffset();var z=Math.max(S,v);(x(),j)[o>>>2>>>0]=60*z,(x(),M)[p>>>2>>>0]=+(S!=v),o=(p=B=>{var W=Math.abs(B);return`UTC${0<=B?"-":"+"}${String(Math.floor(W/60)).padStart(2,"0")}${String(W%60).padStart(2,"0")}`})(S),p=p(v),v<S?(gt(o,g,17),gt(p,f,17)):(gt(o,f,17),gt(p,g,17))}var ay=()=>Date.now();function sy(o,p,g){return g>>>=0,0<=o&&3>=o?(o===0?o=Date.now():o=performance.timeOrigin+performance.now(),o=Math.round(1e6*o),(x(),le)[g>>>3>>>0]=BigInt(o),0):28}var pa=[],Rh=(o,p)=>{pa.length=0;for(var g;g=(x(),H)[o++>>>0];){var f=g!=105;p+=(f&=g!=112)&&p%8?4:0,pa.push(g==112?(x(),j)[p>>>2>>>0]:g==106?(x(),le)[p>>>3>>>0]:g==105?(x(),M)[p>>>2>>>0]:(x(),X)[p>>>3>>>0]),p+=f?8:4}return pa};function oy(o,p,g){return o>>>=0,p=Rh(p>>>0,g>>>0),wa[o](...p)}function uy(o,p,g){return o>>>=0,p=Rh(p>>>0,g>>>0),wa[o](...p)}var ly=()=>{};function dy(o,p){return E(Se(o>>>0,p>>>0))}var py=()=>{throw we+=1,"unwind"};function cy(){return 4294901760}var hy=()=>navigator.hardwareConcurrency,Dt={},ii=o=>{var p;return(p=/\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(o))?+p[1]:(p=/:(\d+):\d+(?:\)|$)/.exec(o))?2147483648|+p[1]:0},Nh=o=>{for(var p of o)(o=ii(p))&&(Dt[o]=p)};function fy(){var o=Error().stack.toString().split(`
`);return o[0]=="Error"&&o.shift(),Nh(o),Dt.sd=ii(o[3]),Dt.Md=o,Dt.sd}function ni(o){if(!(o=Dt[o>>>0]))return 0;var p;if(p=/^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(o))o=p[1];else if(p=/^\s+at (.*) \(.*\)$/.exec(o))o=p[1];else{if(!(p=/^(.+?)@/.exec(o)))return 0;o=p[1]}Je(ni.td??0),p=Yr(o)+1;var g=wr(p);return g&&gt(o,g,p),ni.td=g,ni.td}function my(o){o>>>=0;var p=(x(),H).length;if(o<=p||4294901760<o)return!1;for(var g=1;4>=g;g*=2){var f=p*(1+.2/g);f=Math.min(f,o+100663296);e:{f=(Math.min(4294901760,65536*Math.ceil(Math.max(o,f)/65536))-mt.buffer.byteLength+65535)/65536|0;try{mt.grow(f),U();var v=1;break e}catch{}v=void 0}if(v)return!0}return!1}function gy(o,p,g){if(o>>>=0,p>>>=0,Dt.sd==o)var f=Dt.Md;else(f=Error().stack.toString().split(`
`))[0]=="Error"&&f.shift(),Nh(f);for(var v=3;f[v]&&ii(f[v])!=o;)++v;for(o=0;o<g&&f[o+v];++o)(x(),M)[p+4*o>>>2>>>0]=ii(f[o+v]);return o}var ca,ha={},Dh=()=>{var f;if(!ca){var o,p={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(((f=globalThis.navigator)==null?void 0:f.language)??"C").replace("-","_")+".UTF-8",_:"./this.program"};for(o in ha)ha[o]===void 0?delete p[o]:p[o]=ha[o];var g=[];for(o in p)g.push(`${o}=${p[o]}`);ca=g}return ca};function Ph(o,p){if(n)return ie(19,1,o,p);o>>>=0,p>>>=0;var g,f=0,v=0;for(g of Dh()){var S=p+f;(x(),j)[o+v>>>2>>>0]=S,f+=gt(g,S,1/0)+1,v+=4}return 0}function Uh(o,p){if(n)return ie(20,1,o,p);o>>>=0,p>>>=0;var g=Dh();for(var f of((x(),j)[o>>>2>>>0]=g.length,o=0,g))o+=Yr(f)+1;return(x(),j)[p>>>2>>>0]=o,0}function qh(o){return n?ie(21,1,o):52}function Lh(o,p,g,f){return n?ie(22,1,o,p,g,f):52}function Wh(o,p,g,f){return n?ie(23,1,o,p,g,f):70}var yy=[null,[],[]];function Vh(o,p,g,f){if(n)return ie(24,1,o,p,g,f);p>>>=0,g>>>=0,f>>>=0;for(var v=0,S=0;S<g;S++){var z=(x(),j)[p>>>2>>>0],B=(x(),j)[p+4>>>2>>>0];p+=8;for(var W=0;W<B;W++){var V=o,ae=(x(),H)[z+W>>>0],pe=yy[V];ae===0||ae===10?((V===1?k:E)(oh(pe)),pe.length=0):pe.push(ae)}v+=B}return(x(),j)[f>>>2>>>0]=v,0}function _y(o){return o>>>0}n||(function(){for(var o=t.numThreads-1;o--;)eh();jr.push(async()=>{var p=(async function(){if(!n)return Promise.all(ft.map(Jc))})();Ne++,await p,--Ne==0&&Oe&&(p=Oe,Oe=null,p())})})(),n||(mt=new WebAssembly.Memory({initial:256,maximum:65536,shared:!0}),U()),t.wasmBinary&&(m=t.wasmBinary),t.stackSave=()=>oe(),t.stackRestore=o=>se(o),t.stackAlloc=o=>ga(o),t.setValue=function(o,p,g="i8"){switch(g.endsWith("*")&&(g="*"),g){case"i1":case"i8":(x(),D)[o>>>0]=p;break;case"i16":(x(),G)[o>>>1>>>0]=p;break;case"i32":(x(),M)[o>>>2>>>0]=p;break;case"i64":(x(),le)[o>>>3>>>0]=BigInt(p);break;case"float":(x(),F)[o>>>2>>>0]=p;break;case"double":(x(),X)[o>>>3>>>0]=p;break;case"*":(x(),j)[o>>>2>>>0]=p;break;default:ee(`invalid type for setValue: ${g}`)}},t.getValue=function(o,p="i8"){switch(p.endsWith("*")&&(p="*"),p){case"i1":case"i8":return(x(),D)[o>>>0];case"i16":return(x(),G)[o>>>1>>>0];case"i32":return(x(),M)[o>>>2>>>0];case"i64":return(x(),le)[o>>>3>>>0];case"float":return(x(),F)[o>>>2>>>0];case"double":return(x(),X)[o>>>3>>>0];case"*":return(x(),j)[o>>>2>>>0];default:ee(`invalid type for getValue: ${p}`)}},t.UTF8ToString=Se,t.stringToUTF8=gt,t.lengthBytesUTF8=Yr;var Gh,Hh,ai,Je,wr,fa,Fh,jh,Kh,ma,Qh,Zh,ue,br,Yh,se,ga,oe,Xh,ya,Jh,ef,tf,_a,rf,nf,af,sf,of,uf,lf,df,pf,cf,hf,ff,mf,gf,yf,_f,wf,bf,$f,vf,xf,Tf,Sf,kf,If,Ef,zf,Cf,Af,Of,Mf,Bf,Rf,Nf,Df,Pf,Uf,qf,Lf,Wf,nt,wy=[De,Kr,ih,uh,lh,dh,ph,ch,hh,fh,mh,gh,yh,_h,wh,bh,Oh,Mh,Bh,Ph,Uh,qh,Lh,Wh,Vh],wa={927820:(o,p,g,f,v)=>{if(t===void 0||!t.Zc)return 1;if((o=Se(Number(o>>>0))).startsWith("./")&&(o=o.substring(2)),!(o=t.Zc.get(o)))return 2;if(p=Number(p>>>0),g=Number(g>>>0),f=Number(f>>>0),p+g>o.byteLength)return 3;try{let S=o.subarray(p,p+g);switch(v){case 0:(x(),H).set(S,f>>>0);break;case 1:t.Xd?t.Xd(f,S):t.Ld(f,S);break;default:return 4}return 0}catch{return 4}},928644:(o,p,g)=>{t.xd(o,(x(),H).subarray(p>>>0,p+g>>>0))},928708:()=>t.Zd(),928750:o=>{t.vd(o)},928787:()=>{t.Ed()},928818:()=>{t.Fd()},928847:()=>{t.Jd()},928872:o=>t.Dd(o),928905:o=>t.Hd(o),928937:(o,p,g)=>{t.jd(Number(o),Number(p),Number(g),!0)},929e3:(o,p,g)=>{t.jd(Number(o),Number(p),Number(g))},929057:()=>typeof wasmOffsetConverter<"u",929114:o=>{t.ac("Abs",o,void 0)},929165:o=>{t.ac("Neg",o,void 0)},929216:o=>{t.ac("Floor",o,void 0)},929269:o=>{t.ac("Ceil",o,void 0)},929321:o=>{t.ac("Reciprocal",o,void 0)},929379:o=>{t.ac("Sqrt",o,void 0)},929431:o=>{t.ac("Exp",o,void 0)},929482:o=>{t.ac("Erf",o,void 0)},929533:o=>{t.ac("Sigmoid",o,void 0)},929588:(o,p,g)=>{t.ac("HardSigmoid",o,{alpha:p,beta:g})},929667:o=>{t.ac("Log",o,void 0)},929718:o=>{t.ac("Sin",o,void 0)},929769:o=>{t.ac("Cos",o,void 0)},929820:o=>{t.ac("Tan",o,void 0)},929871:o=>{t.ac("Asin",o,void 0)},929923:o=>{t.ac("Acos",o,void 0)},929975:o=>{t.ac("Atan",o,void 0)},930027:o=>{t.ac("Sinh",o,void 0)},930079:o=>{t.ac("Cosh",o,void 0)},930131:o=>{t.ac("Asinh",o,void 0)},930184:o=>{t.ac("Acosh",o,void 0)},930237:o=>{t.ac("Atanh",o,void 0)},930290:o=>{t.ac("Tanh",o,void 0)},930342:o=>{t.ac("Not",o,void 0)},930393:(o,p,g)=>{t.ac("Clip",o,{min:p,max:g})},930462:o=>{t.ac("Clip",o,void 0)},930514:(o,p)=>{t.ac("Elu",o,{alpha:p})},930572:o=>{t.ac("Gelu",o,void 0)},930624:o=>{t.ac("Relu",o,void 0)},930676:(o,p)=>{t.ac("LeakyRelu",o,{alpha:p})},930740:(o,p)=>{t.ac("ThresholdedRelu",o,{alpha:p})},930810:(o,p)=>{t.ac("Cast",o,{to:p})},930868:o=>{t.ac("Add",o,void 0)},930919:o=>{t.ac("Sub",o,void 0)},930970:o=>{t.ac("Mul",o,void 0)},931021:o=>{t.ac("Div",o,void 0)},931072:o=>{t.ac("Pow",o,void 0)},931123:o=>{t.ac("Equal",o,void 0)},931176:o=>{t.ac("Greater",o,void 0)},931231:o=>{t.ac("GreaterOrEqual",o,void 0)},931293:o=>{t.ac("Less",o,void 0)},931345:o=>{t.ac("LessOrEqual",o,void 0)},931404:(o,p,g,f,v)=>{t.ac("ReduceMean",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},931579:(o,p,g,f,v)=>{t.ac("ReduceMax",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},931753:(o,p,g,f,v)=>{t.ac("ReduceMin",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},931927:(o,p,g,f,v)=>{t.ac("ReduceProd",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932102:(o,p,g,f,v)=>{t.ac("ReduceSum",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932276:(o,p,g,f,v)=>{t.ac("ReduceL1",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932449:(o,p,g,f,v)=>{t.ac("ReduceL2",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932622:(o,p,g,f,v)=>{t.ac("ReduceLogSum",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932799:(o,p,g,f,v)=>{t.ac("ReduceSumSquare",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},932979:(o,p,g,f,v)=>{t.ac("ReduceLogSumExp",o,{keepDims:!!p,noopWithEmptyAxes:!!g,axes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},933159:o=>{t.ac("Where",o,void 0)},933212:(o,p,g)=>{t.ac("Transpose",o,{perm:p?Array.from((x(),M).subarray(Number(p)>>>0,Number(g)>>>0)):[]})},933336:(o,p,g,f)=>{t.ac("DepthToSpace",o,{blocksize:p,mode:Se(g),format:f?"NHWC":"NCHW"})},933469:(o,p,g,f)=>{t.ac("DepthToSpace",o,{blocksize:p,mode:Se(g),format:f?"NHWC":"NCHW"})},933602:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be,_t)=>{t.ac("ConvTranspose",o,{format:W?"NHWC":"NCHW",autoPad:p,dilations:[g],group:f,kernelShape:[v],pads:[S,z],strides:[B],wIsConst:()=>!!(x(),D)[V>>>0],outputPadding:ae?Array.from((x(),M).subarray(Number(ae)>>>0,Number(pe)>>>0)):[],outputShape:ye?Array.from((x(),M).subarray(Number(ye)>>>0,Number(be)>>>0)):[],activation:Se(_t)})},934035:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("ConvTranspose",o,{format:B?"NHWC":"NCHW",autoPad:p,dilations:Array.from((x(),M).subarray(Number(g)>>>0,2+(Number(g)>>>0)>>>0)),group:f,kernelShape:Array.from((x(),M).subarray(Number(v)>>>0,2+(Number(v)>>>0)>>>0)),pads:Array.from((x(),M).subarray(Number(S)>>>0,4+(Number(S)>>>0)>>>0)),strides:Array.from((x(),M).subarray(Number(z)>>>0,2+(Number(z)>>>0)>>>0)),wIsConst:()=>!!(x(),D)[W>>>0],outputPadding:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],outputShape:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[],activation:Se(be)})},934696:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be,_t)=>{t.ac("ConvTranspose",o,{format:W?"NHWC":"NCHW",autoPad:p,dilations:[g],group:f,kernelShape:[v],pads:[S,z],strides:[B],wIsConst:()=>!!(x(),D)[V>>>0],outputPadding:ae?Array.from((x(),M).subarray(Number(ae)>>>0,Number(pe)>>>0)):[],outputShape:ye?Array.from((x(),M).subarray(Number(ye)>>>0,Number(be)>>>0)):[],activation:Se(_t)})},935129:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("ConvTranspose",o,{format:B?"NHWC":"NCHW",autoPad:p,dilations:Array.from((x(),M).subarray(Number(g)>>>0,2+(Number(g)>>>0)>>>0)),group:f,kernelShape:Array.from((x(),M).subarray(Number(v)>>>0,2+(Number(v)>>>0)>>>0)),pads:Array.from((x(),M).subarray(Number(S)>>>0,4+(Number(S)>>>0)>>>0)),strides:Array.from((x(),M).subarray(Number(z)>>>0,2+(Number(z)>>>0)>>>0)),wIsConst:()=>!!(x(),D)[W>>>0],outputPadding:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],outputShape:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[],activation:Se(be)})},935790:(o,p)=>{t.ac("GlobalAveragePool",o,{format:p?"NHWC":"NCHW"})},935881:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("AveragePool",o,{format:be?"NHWC":"NCHW",auto_pad:p,ceil_mode:g,count_include_pad:f,storage_order:v,dilations:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[],kernel_shape:B?Array.from((x(),M).subarray(Number(B)>>>0,Number(W)>>>0)):[],pads:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],strides:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[]})},936360:(o,p)=>{t.ac("GlobalAveragePool",o,{format:p?"NHWC":"NCHW"})},936451:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("AveragePool",o,{format:be?"NHWC":"NCHW",auto_pad:p,ceil_mode:g,count_include_pad:f,storage_order:v,dilations:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[],kernel_shape:B?Array.from((x(),M).subarray(Number(B)>>>0,Number(W)>>>0)):[],pads:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],strides:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[]})},936930:(o,p)=>{t.ac("GlobalMaxPool",o,{format:p?"NHWC":"NCHW"})},937017:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("MaxPool",o,{format:be?"NHWC":"NCHW",auto_pad:p,ceil_mode:g,count_include_pad:f,storage_order:v,dilations:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[],kernel_shape:B?Array.from((x(),M).subarray(Number(B)>>>0,Number(W)>>>0)):[],pads:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],strides:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[]})},937492:(o,p)=>{t.ac("GlobalMaxPool",o,{format:p?"NHWC":"NCHW"})},937579:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be)=>{t.ac("MaxPool",o,{format:be?"NHWC":"NCHW",auto_pad:p,ceil_mode:g,count_include_pad:f,storage_order:v,dilations:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[],kernel_shape:B?Array.from((x(),M).subarray(Number(B)>>>0,Number(W)>>>0)):[],pads:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],strides:pe?Array.from((x(),M).subarray(Number(pe)>>>0,Number(ye)>>>0)):[]})},938054:(o,p,g,f,v)=>{t.ac("Gemm",o,{alpha:p,beta:g,transA:f,transB:v})},938158:o=>{t.ac("MatMul",o,void 0)},938212:(o,p,g,f)=>{t.ac("ArgMax",o,{keepDims:!!p,selectLastIndex:!!g,axis:f})},938320:(o,p,g,f)=>{t.ac("ArgMin",o,{keepDims:!!p,selectLastIndex:!!g,axis:f})},938428:(o,p)=>{t.ac("Softmax",o,{axis:p})},938491:(o,p)=>{t.ac("Concat",o,{axis:p})},938551:(o,p,g,f,v)=>{t.ac("Split",o,{axis:p,numOutputs:g,splitSizes:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},938707:o=>{t.ac("Expand",o,void 0)},938761:(o,p)=>{t.ac("Gather",o,{axis:Number(p)})},938832:(o,p)=>{t.ac("GatherElements",o,{axis:Number(p)})},938911:(o,p)=>{t.ac("GatherND",o,{batch_dims:Number(p)})},938990:(o,p,g,f,v,S,z,B,W,V,ae)=>{t.ac("Resize",o,{antialias:p,axes:g?Array.from((x(),M).subarray(Number(g)>>>0,Number(f)>>>0)):[],coordinateTransformMode:Se(v),cubicCoeffA:S,excludeOutside:z,extrapolationValue:B,keepAspectRatioPolicy:Se(W),mode:Se(V),nearestMode:Se(ae)})},939352:(o,p,g,f,v,S,z)=>{t.ac("Slice",o,{starts:p?Array.from((x(),M).subarray(Number(p)>>>0,Number(g)>>>0)):[],ends:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[],axes:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[]})},939616:o=>{t.ac("Tile",o,void 0)},939668:(o,p,g)=>{t.ac("InstanceNormalization",o,{epsilon:p,format:g?"NHWC":"NCHW"})},939782:(o,p,g)=>{t.ac("InstanceNormalization",o,{epsilon:p,format:g?"NHWC":"NCHW"})},939896:o=>{t.ac("Range",o,void 0)},939949:(o,p)=>{t.ac("Einsum",o,{equation:Se(p)})},940030:(o,p,g,f,v)=>{t.ac("Pad",o,{mode:p,value:g,pads:f?Array.from((x(),M).subarray(Number(f)>>>0,Number(v)>>>0)):[]})},940173:(o,p,g,f,v,S)=>{t.ac("BatchNormalization",o,{epsilon:p,momentum:g,spatial:!!v,trainingMode:!!f,format:S?"NHWC":"NCHW"})},940342:(o,p,g,f,v,S)=>{t.ac("BatchNormalization",o,{epsilon:p,momentum:g,spatial:!!v,trainingMode:!!f,format:S?"NHWC":"NCHW"})},940511:(o,p,g)=>{t.ac("CumSum",o,{exclusive:Number(p),reverse:Number(g)})},940608:(o,p,g)=>{t.ac("DequantizeLinear",o,{axis:p,blockSize:g})},940698:(o,p,g,f,v)=>{t.ac("GridSample",o,{align_corners:p,mode:Se(g),padding_mode:Se(f),format:v?"NHWC":"NCHW"})},940868:(o,p,g,f,v)=>{t.ac("GridSample",o,{align_corners:p,mode:Se(g),padding_mode:Se(f),format:v?"NHWC":"NCHW"})},941038:(o,p)=>{t.ac("ScatterND",o,{reduction:Se(p)})},941123:(o,p,g,f,v,S,z,B,W)=>{t.ac("Attention",o,{numHeads:p,isUnidirectional:g,maskFilterValue:f,scale:v,doRotary:S,qkvHiddenSizes:z?Array.from((x(),M).subarray(Number(B)>>>0,Number(B)+z>>>0)):[],pastPresentShareBuffer:!!W})},941395:o=>{t.ac("BiasAdd",o,void 0)},941450:o=>{t.ac("BiasSplitGelu",o,void 0)},941511:o=>{t.ac("FastGelu",o,void 0)},941567:(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be,_t,ba)=>{t.ac("Conv",o,{format:pe?"NHWC":"NCHW",auto_pad:p,dilations:g?Array.from((x(),M).subarray(Number(g)>>>0,Number(f)>>>0)):[],group:v,kernel_shape:S?Array.from((x(),M).subarray(Number(S)>>>0,Number(z)>>>0)):[],pads:B?Array.from((x(),M).subarray(Number(B)>>>0,Number(W)>>>0)):[],strides:V?Array.from((x(),M).subarray(Number(V)>>>0,Number(ae)>>>0)):[],w_is_const:()=>!!(x(),D)[Number(ye)>>>0],activation:Se(be),activation_params:_t?Array.from((x(),F).subarray(Number(_t)>>>0,Number(ba)>>>0)):[]})},942151:o=>{t.ac("Gelu",o,void 0)},942203:(o,p,g,f,v,S,z,B,W)=>{t.ac("GroupQueryAttention",o,{numHeads:p,kvNumHeads:g,scale:f,softcap:v,doRotary:S,rotaryInterleaved:z,smoothSoftmax:B,localWindowSize:W})},942420:(o,p,g,f)=>{t.ac("LayerNormalization",o,{axis:p,epsilon:g,simplified:!!f})},942531:(o,p,g,f)=>{t.ac("LayerNormalization",o,{axis:p,epsilon:g,simplified:!!f})},942642:(o,p,g,f,v,S)=>{t.ac("MatMulNBits",o,{k:p,n:g,accuracyLevel:f,bits:v,blockSize:S})},942769:(o,p,g,f,v,S)=>{t.ac("MultiHeadAttention",o,{numHeads:p,isUnidirectional:g,maskFilterValue:f,scale:v,doRotary:S})},942928:(o,p)=>{t.ac("QuickGelu",o,{alpha:p})},942992:(o,p,g,f,v)=>{t.ac("RotaryEmbedding",o,{interleaved:!!p,numHeads:g,rotaryEmbeddingDim:f,scale:v})},943131:(o,p,g)=>{t.ac("SkipLayerNormalization",o,{epsilon:p,simplified:!!g})},943233:(o,p,g)=>{t.ac("SkipLayerNormalization",o,{epsilon:p,simplified:!!g})},943335:(o,p,g,f)=>{t.ac("GatherBlockQuantized",o,{gatherAxis:p,quantizeAxis:g,blockSize:f})},943456:o=>{t.Id(o)},943490:(o,p)=>t.Kd(Number(o),Number(p),t.$c.Nd,t.$c.errors)};function by(o,p,g){return Ih(async()=>{await t.Gd(Number(o),Number(p),Number(g))})}function $y(){return typeof wasmOffsetConverter<"u"}function vy(o,p,g,f){var v=oe();try{return df(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function xy(o,p,g){var f=oe();try{return sf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;ue(1,0)}}function Ty(o,p,g){var f=oe();try{tf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;ue(1,0)}}function Sy(o,p){var g=oe();try{return _a(o,p)}catch(f){if(se(g),f!==f+0)throw f;ue(1,0)}}function ky(o){var p=oe();try{rf(o)}catch(g){if(se(p),g!==g+0)throw g;ue(1,0)}}function Iy(o,p,g,f,v,S,z){var B=oe();try{return uf(o,p,g,f,v,S,z)}catch(W){if(se(B),W!==W+0)throw W;ue(1,0)}}function Ey(o,p){var g=oe();try{pf(o,p)}catch(f){if(se(g),f!==f+0)throw f;ue(1,0)}}function zy(o,p,g,f,v,S){var z=oe();try{nf(o,p,g,f,v,S)}catch(B){if(se(z),B!==B+0)throw B;ue(1,0)}}function Cy(o,p,g,f){var v=oe();try{lf(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function Ay(o,p,g,f,v){var S=oe();try{af(o,p,g,f,v)}catch(z){if(se(S),z!==z+0)throw z;ue(1,0)}}function Oy(o,p,g,f,v,S,z){var B=oe();try{hf(o,p,g,f,v,S,z)}catch(W){if(se(B),W!==W+0)throw W;ue(1,0)}}function My(o,p,g,f,v,S,z){var B=oe();try{ff(o,p,g,f,v,S,z)}catch(W){if(se(B),W!==W+0)throw W;ue(1,0)}}function By(o,p,g,f,v,S,z,B){var W=oe();try{_f(o,p,g,f,v,S,z,B)}catch(V){if(se(W),V!==V+0)throw V;ue(1,0)}}function Ry(o,p,g,f,v){var S=oe();try{return cf(o,p,g,f,v)}catch(z){if(se(S),z!==z+0)throw z;ue(1,0)}}function Ny(o,p,g,f,v,S,z,B){var W=oe();try{wf(o,p,g,f,v,S,z,B)}catch(V){if(se(W),V!==V+0)throw V;ue(1,0)}}function Dy(o,p,g,f,v,S,z,B,W,V,ae,pe){var ye=oe();try{mf(o,p,g,f,v,S,z,B,W,V,ae,pe)}catch(be){if(se(ye),be!==be+0)throw be;ue(1,0)}}function Py(o,p,g,f,v,S){var z=oe();try{return gf(o,p,g,f,v,S)}catch(B){if(se(z),B!==B+0)throw B;ue(1,0)}}function Uy(o,p,g){var f=oe();try{return bf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;return ue(1,0),0n}}function qy(o,p,g,f,v,S,z,B,W){var V=oe();try{of(o,p,g,f,v,S,z,B,W)}catch(ae){if(se(V),ae!==ae+0)throw ae;ue(1,0)}}function Ly(o){var p=oe();try{return $f(o)}catch(g){if(se(p),g!==g+0)throw g;ue(1,0)}}function Wy(o,p,g){var f=oe();try{return vf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;ue(1,0)}}function Vy(o,p){var g=oe();try{return Pf(o,p)}catch(f){if(se(g),f!==f+0)throw f;return ue(1,0),0n}}function Gy(o,p,g,f,v){var S=oe();try{xf(o,p,g,f,v)}catch(z){if(se(S),z!==z+0)throw z;ue(1,0)}}function Hy(o){var p=oe();try{return Tf(o)}catch(g){if(se(p),g!==g+0)throw g;return ue(1,0),0n}}function Fy(o,p,g,f,v,S){var z=oe();try{return Cf(o,p,g,f,v,S)}catch(B){if(se(z),B!==B+0)throw B;ue(1,0)}}function jy(o,p,g,f,v,S){var z=oe();try{return Af(o,p,g,f,v,S)}catch(B){if(se(z),B!==B+0)throw B;ue(1,0)}}function Ky(o,p,g,f,v,S,z,B){var W=oe();try{return yf(o,p,g,f,v,S,z,B)}catch(V){if(se(W),V!==V+0)throw V;ue(1,0)}}function Qy(o,p,g,f,v){var S=oe();try{return Of(o,p,g,f,v)}catch(z){if(se(S),z!==z+0)throw z;return ue(1,0),0n}}function Zy(o,p,g,f){var v=oe();try{return Mf(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function Yy(o,p,g,f){var v=oe();try{return Bf(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function Xy(o,p,g,f,v,S,z,B,W,V,ae,pe){var ye=oe();try{return Rf(o,p,g,f,v,S,z,B,W,V,ae,pe)}catch(be){if(se(ye),be!==be+0)throw be;ue(1,0)}}function Jy(o,p,g,f,v,S,z,B,W,V,ae){var pe=oe();try{Ef(o,p,g,f,v,S,z,B,W,V,ae)}catch(ye){if(se(pe),ye!==ye+0)throw ye;ue(1,0)}}function e_(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be,_t,ba){var s_=oe();try{zf(o,p,g,f,v,S,z,B,W,V,ae,pe,ye,be,_t,ba)}catch($a){if(se(s_),$a!==$a+0)throw $a;ue(1,0)}}function t_(o,p,g,f){var v=oe();try{return Nf(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function r_(o,p,g,f,v){var S=oe();try{return Df(o,p,g,f,v)}catch(z){if(se(S),z!==z+0)throw z;ue(1,0)}}function i_(o,p,g){var f=oe();try{return Sf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;ue(1,0)}}function n_(o,p,g){var f=oe();try{return kf(o,p,g)}catch(v){if(se(f),v!==v+0)throw v;ue(1,0)}}function a_(o,p,g,f){var v=oe();try{If(o,p,g,f)}catch(S){if(se(v),S!==S+0)throw S;ue(1,0)}}function si(){if(0<Ne)Oe=si;else if(n)w==null||w(t),J();else{for(var o=jr;0<o.length;)o.shift()(t);0<Ne?Oe=si:(t.calledRun=!0,C||(J(),w==null||w(t)))}}return n||(nt=await pt(),si()),t.PTR_SIZE=4,P?t:new Promise((o,p)=>{w=o,T=p})}var Ga,Ha,fm=q(()=>{var e,t;Ga=Va,Ha=(t=(e=globalThis.self)==null?void 0:e.name)==null?void 0:t.startsWith("em-pthread"),Ha&&Va()}),gi,yi,Fa,Be,ja,Tr,Ka,Qa,_i,Za,wi,Ya,bi,Xa,$i=q(()=>{hi(),gi=typeof location>"u"?void 0:location.origin,yi=self.location.href>"file:"&&self.location.href<"file;",Fa=()=>{{if(yi){let e=URL;return new URL(new e("ort.bundle.min.mjs",self.location.href).href,gi).href}return self.location.href}},Be=Fa(),ja=()=>{if(Be&&!Be.startsWith("blob:"))return Be.substring(0,Be.lastIndexOf("/")+1)},Tr=(e,t)=>{try{let r=t??Be;return(r?new URL(e,r):new URL(e)).origin===gi}catch{return!1}},Ka=(e,t)=>{let r=t??Be;try{return(r?new URL(e,r):new URL(e)).href}catch{return}},Qa=(e,t)=>`${t??"./"}${e}`,_i=async e=>{let t=await(await fetch(e,{credentials:"same-origin"})).blob();return URL.createObjectURL(t)},Za=async e=>(await import(e)).default,wi=(hm(),Qt(qa)).default,Ya=async()=>{if(!Be)throw new Error("Failed to load proxy worker: cannot determine the script source URL.");if(Tr(Be))return[void 0,wi()];let e=await _i(Be);return[e,wi(e)]},bi=(fm(),Qt(Wa)).default,Xa=async(e,t,r,i)=>{let n=bi&&!(e||t);if(n)if(Be)n=Tr(Be);else if(i&&!r)n=!0;else throw new Error("cannot determine the script source URL.");if(n)return[void 0,bi];{let a="ort-wasm-simd-threaded.jsep.mjs",s=e??Ka(a,t),u=r&&s&&!Tr(s,t),l=u?await _i(s):s??Qa(a,t);return[u?l:void 0,await Za(l)]}}}),vi,Sr,Jt,xi,Ja,es,ts,Ti,_e,vt=q(()=>{$i(),Sr=!1,Jt=!1,xi=!1,Ja=()=>{if(typeof SharedArrayBuffer>"u")return!1;try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},es=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},ts=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,19,1,17,0,65,1,253,15,65,2,253,15,65,3,253,15,253,147,2,11]))}catch{return!1}},Ti=async e=>{if(Sr)return Promise.resolve();if(Jt)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(xi)throw new Error("previous call to 'initializeWebAssembly()' failed.");Jt=!0;let t=e.initTimeout,r=e.numThreads;if(e.simd!==!1){if(e.simd==="relaxed"){if(!ts())throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.")}else if(!es())throw new Error("WebAssembly SIMD is not supported in the current environment.")}let i=Ja();r>1&&!i&&(typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+r+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."),e.numThreads=r=1);let n=e.wasmPaths,a=typeof n=="string"?n:void 0,s=n==null?void 0:n.mjs,u=(s==null?void 0:s.href)??s,l=n==null?void 0:n.wasm,d=(l==null?void 0:l.href)??l,h=e.wasmBinary,[c,m]=await Xa(u,a,r>1,!!h||!!d),y=!1,_=[];if(t>0&&_.push(new Promise(w=>{setTimeout(()=>{y=!0,w()},t)})),_.push(new Promise((w,T)=>{let $={numThreads:r};if(h)$.wasmBinary=h;else if(d||a)$.locateFile=b=>d??a+b;else if(u&&u.indexOf("blob:")!==0)$.locateFile=b=>new URL(b,u).href;else if(c){let b=ja();b&&($.locateFile=I=>b+I)}m($).then(b=>{Jt=!1,Sr=!0,vi=b,w(),c&&URL.revokeObjectURL(c)},b=>{Jt=!1,xi=!0,T(b)})})),await Promise.race(_),y)throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`)},_e=()=>{if(Sr&&vi)return vi;throw new Error("WebAssembly is not initialized yet.")}}),Le,kr,fe,Si=q(()=>{vt(),Le=(e,t)=>{let r=_e(),i=r.lengthBytesUTF8(e)+1,n=r._malloc(i);return r.stringToUTF8(e,n,i),t.push(n),n},kr=(e,t,r,i)=>{if(typeof e=="object"&&e!==null){if(r.has(e))throw new Error("Circular reference in options");r.add(e)}Object.entries(e).forEach(([n,a])=>{let s=t?t+n:n;if(typeof a=="object")kr(a,s+".",r,i);else if(typeof a=="string"||typeof a=="number")i(s,a.toString());else if(typeof a=="boolean")i(s,a?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof a}`)})},fe=e=>{let t=_e(),r=t.stackSave();try{let i=t.PTR_SIZE,n=t.stackAlloc(2*i);t._OrtGetLastError(n,n+i);let a=Number(t.getValue(n,i===4?"i32":"i64")),s=t.getValue(n+i,"*"),u=s?t.UTF8ToString(s):"";throw new Error(`${e} ERROR_CODE: ${a}, ERROR_MESSAGE: ${u}`)}finally{t.stackRestore(r)}}}),rs,mm=q(()=>{vt(),Si(),rs=e=>{let t=_e(),r=0,i=[],n=e||{};try{if((e==null?void 0:e.logSeverityLevel)===void 0)n.logSeverityLevel=2;else if(typeof e.logSeverityLevel!="number"||!Number.isInteger(e.logSeverityLevel)||e.logSeverityLevel<0||e.logSeverityLevel>4)throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);if((e==null?void 0:e.logVerbosityLevel)===void 0)n.logVerbosityLevel=0;else if(typeof e.logVerbosityLevel!="number"||!Number.isInteger(e.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);(e==null?void 0:e.terminate)===void 0&&(n.terminate=!1);let a=0;return(e==null?void 0:e.tag)!==void 0&&(a=Le(e.tag,i)),r=t._OrtCreateRunOptions(n.logSeverityLevel,n.logVerbosityLevel,!!n.terminate,a),r===0&&fe("Can't create run options."),(e==null?void 0:e.extra)!==void 0&&kr(e.extra,"",new WeakSet,(s,u)=>{let l=Le(s,i),d=Le(u,i);t._OrtAddRunConfigEntry(r,l,d)!==0&&fe(`Can't set a run config entry: ${s} - ${u}.`)}),[r,i]}catch(a){throw r!==0&&t._OrtReleaseRunOptions(r),i.forEach(s=>t._free(s)),a}}}),is,ns,as,er,ss,os,gm=q(()=>{vt(),Si(),is=e=>{switch(e){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"layout":return 3;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${e}`)}},ns=e=>{switch(e){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${e}`)}},as=e=>{e.extra||(e.extra={}),e.extra.session||(e.extra.session={});let t=e.extra.session;t.use_ort_model_bytes_directly||(t.use_ort_model_bytes_directly="1"),e.executionProviders&&e.executionProviders.some(r=>(typeof r=="string"?r:r.name)==="webgpu")&&(e.enableMemPattern=!1)},er=(e,t,r,i)=>{let n=Le(t,i),a=Le(r,i);_e()._OrtAddSessionConfigEntry(e,n,a)!==0&&fe(`Can't set a session config entry: ${t} - ${r}.`)},ss=async(e,t,r)=>{let i=t.executionProviders;for(let n of i){let a=typeof n=="string"?n:n.name,s=[];switch(a){case"webnn":if(a="WEBNN",typeof n!="string"){let c=n==null?void 0:n.deviceType;c&&er(e,"deviceType",c,r)}break;case"webgpu":if(a="JS",typeof n!="string"){let c=n;if(c!=null&&c.preferredLayout){if(c.preferredLayout!=="NCHW"&&c.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${c.preferredLayout}`);er(e,"preferredLayout",c.preferredLayout,r)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${a}`)}let u=Le(a,r),l=s.length,d=0,h=0;if(l>0){d=_e()._malloc(l*_e().PTR_SIZE),r.push(d),h=_e()._malloc(l*_e().PTR_SIZE),r.push(h);for(let c=0;c<l;c++)_e().setValue(d+c*_e().PTR_SIZE,s[c][0],"*"),_e().setValue(h+c*_e().PTR_SIZE,s[c][1],"*")}await _e()._OrtAppendExecutionProvider(e,u,d,h,l)!==0&&fe(`Can't append execution provider: ${a}.`)}},os=async e=>{let t=_e(),r=0,i=[],n=e||{};as(n);try{let a=is(n.graphOptimizationLevel??"all"),s=ns(n.executionMode??"sequential"),u=typeof n.logId=="string"?Le(n.logId,i):0,l=n.logSeverityLevel??2;if(!Number.isInteger(l)||l<0||l>4)throw new Error(`log severity level is not valid: ${l}`);let d=n.logVerbosityLevel??0;if(!Number.isInteger(d)||d<0||d>4)throw new Error(`log verbosity level is not valid: ${d}`);let h=typeof n.optimizedModelFilePath=="string"?Le(n.optimizedModelFilePath,i):0;if(r=t._OrtCreateSessionOptions(a,!!n.enableCpuMemArena,!!n.enableMemPattern,s,!!n.enableProfiling,0,u,l,d,h),r===0&&fe("Can't create session options."),n.executionProviders&&await ss(r,n,i),n.enableGraphCapture!==void 0){if(typeof n.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${n.enableGraphCapture}`);er(r,"enableGraphCapture",n.enableGraphCapture.toString(),i)}if(n.freeDimensionOverrides)for(let[c,m]of Object.entries(n.freeDimensionOverrides)){if(typeof c!="string")throw new Error(`free dimension override name must be a string: ${c}`);if(typeof m!="number"||!Number.isInteger(m)||m<0)throw new Error(`free dimension override value must be a non-negative integer: ${m}`);let y=Le(c,i);t._OrtAddFreeDimensionOverride(r,y,m)!==0&&fe(`Can't set a free dimension override: ${c} - ${m}.`)}return n.extra!==void 0&&kr(n.extra,"",new WeakSet,(c,m)=>{er(r,c,m,i)}),[r,i]}catch(a){throw r!==0&&t._OrtReleaseSessionOptions(r)!==0&&fe("Can't release session options."),i.forEach(s=>t._free(s)),a}}}),xt,et,Tt,Ir,Er,ki,Ii,Ei,te=q(()=>{xt=e=>{switch(e){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;case"int4":return 22;case"uint4":return 21;default:throw new Error(`unsupported data type: ${e}`)}},et=e=>{switch(e){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";case 22:return"int4";case 21:return"uint4";default:throw new Error(`unsupported data type: ${e}`)}},Tt=(e,t)=>{let r=[-1,4,1,1,2,2,4,8,-1,1,2,8,4,8,-1,-1,-1,-1,-1,-1,-1,.5,.5][e],i=typeof t=="number"?t:t.reduce((n,a)=>n*a,1);return r>0?Math.ceil(i*r):void 0},Ir=e=>{switch(e){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${e}`)}},Er=e=>{switch(e){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${e}`)}},ki=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Ii=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint64"||e==="int8"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Ei=e=>{switch(e){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;case"ml-tensor":return 5;default:throw new Error(`unsupported data location: ${e}`)}}}),zi,us=q(()=>{hi(),zi=async e=>{if(typeof e=="string"){let t=await fetch(e);if(!t.ok)throw new Error(`failed to load external data file: ${e}`);let r=t.headers.get("Content-Length"),i=r?parseInt(r,10):0;if(i<1073741824)return new Uint8Array(await t.arrayBuffer());{if(!t.body)throw new Error(`failed to load external data file: ${e}, no response body.`);let n=t.body.getReader(),a;try{a=new ArrayBuffer(i)}catch(u){if(u instanceof RangeError){let l=Math.ceil(i/65536);a=new WebAssembly.Memory({initial:l,maximum:l}).buffer}else throw u}let s=0;for(;;){let{done:u,value:l}=await n.read();if(u)break;let d=l.byteLength;new Uint8Array(a,s,d).set(l),s+=d}return new Uint8Array(a,0,i)}}else return e instanceof Blob?new Uint8Array(await e.arrayBuffer()):e instanceof Uint8Array?e:new Uint8Array(e)}}),ls,ds,ps,cs,Ci,hs,de,tt=q(()=>{te(),ls=["V","I","W","E","F"],ds=(e,t)=>{console.log(`[${ls[e]},${new Date().toISOString()}]${t}`)},Ci=(e,t)=>{ps=e,cs=t},hs=(e,t)=>{let r=Er(e),i=Er(ps);r>=i&&ds(r,typeof t=="function"?t():t)},de=(...e)=>{cs&&hs(...e)}}),fs,Lt,O,zr,ms,gs,ys,re=q(()=>{fs=class{static calcMatMulShape(e,t){return e[1]!==t[0]?void 0:[e[0],t[1]]}},Lt=class{static calcShape(e,t,r=!1){let i=e.length,n=t.length;if(i===0)return t;if(n===0)return e;let a=Math.max(e.length,t.length),s=new Array(a);if(r){if(i<2||n<2)return;let u=fs.calcMatMulShape([e[i-2],e[i-1]],[t[n-2],t[n-1]]);if(u===void 0)return;[s[a-2],s[a-1]]=u}for(let u=r?3:1;u<=a;u++){let l=i-u<0?1:e[i-u],d=n-u<0?1:t[n-u];if(l!==d&&l>1&&d>1)return;let h=Math.max(l,d);if(l&&d)s[a-u]=Math.max(l,d);else{if(h>1)return;s[a-u]=0}}return s}static isValidBroadcast(e,t){let r=e.length,i=t.length;if(r>i)return!1;for(let n=1;n<=r;n++)if(e[r-n]!==1&&e[r-n]!==t[i-n])return!1;return!0}},O=class oi{static size(t){return oi.getSizeFromDimensionRange(t,0,t.length)}static convertShape(t,r=4){let i=t.length;if(i===0)return[];let n=new Array(i),a=i-1;for(;a>=0;){if(t[a]%r===0){n[a]=t[a]/r;break}if(r%t[a]!==0)throw new Error("cannot convert shape");n[a]=1,r/=t[a],a--}for(a--;a>=0;a--)n[a]=t[a];return n}static sizeFromDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeFromDimension as Tensor has ${t.length} dimensions.`);return oi.getSizeFromDimensionRange(t,r,t.length)}static sizeToDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeToDimension as Tensor has ${t.length} dimensions.`);return oi.getSizeFromDimensionRange(t,0,r)}static getSizeFromDimensionRange(t,r,i){let n=1;for(let a=r;a<i;a++){if(t[a]<0)throw new Error("cannot get valid size from specified dimension range. Most likely the range contains negative values in them.");n*=Number(t[a])}return n}static computeStrides(t){let r=t.length;if(r===0)return[];if(r===1)return[1];let i=new Array(r);i[r-1]=1,i[r-2]=t[r-1];for(let n=r-3;n>=0;--n)i[n]=i[n+1]*t[n+1];return i}static normalizeAxis(t,r){if(t<-r&&t>=r)throw new Error("unsupported axis for this operation.");return t<0?t+r:t}static normalizeAxes(t,r){return t.map(i=>this.normalizeAxis(i,r??t.length))}static sortBasedOnPerm(t,r){return r?r.map(i=>t[i]):t.slice().reverse()}static padShape(t,r){let i=t.length;return t.map((n,a)=>n+r[a]+r[a+i])}static areEqual(t,r){return t.length!==r.length?!1:t.every((i,n)=>i===r[n])}},zr=class $r{static adjustPoolAttributes(t,r,i,n,a,s){if(!t&&i.length!==r.length-2)throw new Error("length of specified kernel shapes should be 2 less than length of input dimensions");if(t)for(let u=0;u<r.length-2;u++)u>=i.length?i.push(r[u+2]):i[u]=r[u+2];for(let u=0;u<i.length;u++)if(u<n.length){if(n[u]<0)throw new Error("strides should be greater than or equal to 1")}else n.push(1);for(let u=0;u<i.length;u++)if(u<a.length){if(a[u]<0)throw new Error("dilations should be greater than or equal to 1")}else a.push(1);for(let u=0;u<i.length*2;u++)if(u<s.length){if(s[u]<0)throw new Error("pad should be greater than or equal to 1")}else s.push(0);for(let u=0;u<i.length;u++){if(i[u]<=0)throw new Error("kernel shapes need to be greater than 0");if(s[u]>=i[u]||s[u+i.length]>=i[u])throw new Error("pads should be smaller than kernel")}}static adjustPadsBasedOnAutoPad(t,r,i,n,a,s,u){if(u){if(a.length!==2*(t.length-2))throw new Error("length of pads should be twice the length of data dimensions");if(r.length!==t.length-2)throw new Error("length of strides should be the length of data dimensions");if(n.length!==t.length-2)throw new Error("length of kernel shapes should be the length of data dimensions");for(let l=0;l<t.length-2;l++)$r.adjustPadAndReturnShape(t[l+(s?1:2)],r[l],i[l],n[l],a,l,l+t.length-2,u)}}static computePoolOutputShape(t,r,i,n,a,s,u){if(r.length<=0)throw new Error("input shape must be of size greater than 0");let l=[r[0],r[1]];return $r.computeShapeHelper(t,r,l,i,n,a,s,u),l}static computeConvOutputShape(t,r,i,n,a,s,u){if(t.length<=0||r.length<=0)throw new Error("invalid input tensor dims or invalid filter tensor dims");let l=[t[0],r[0]];return $r.computeShapeHelper(!1,t,l,i,n,a,s,u),l}static computeShapeHelper(t,r,i,n,a,s,u,l){if(t)for(let d=0;d<r.length-2;d++)i.push(1);else for(let d=0;d<r.length-2;d++)i.push($r.adjustPadAndReturnShape(r[d+2],n[d],a[d],s[d],u,d,d+r.length-2,l))}static adjustPadAndReturnShape(t,r,i,n,a,s,u,l){let d=i*(n-1)+1;if(l&&l!=="NOTSET")switch(l){case"VALID":return a[s]=0,a[u]=0,Math.floor((t-d)/r+1);case"SAME_LOWER":case"SAME_UPPER":if(i!==1)throw new Error("Dilation not supported for SAME_UPPER or SAME_LOWER");{let h=((t+r-1)/r-1)*r+n-t;return a[s]=Math.floor(l==="SAME_LOWER"?(h+1)/2:h/2),a[u]=h-a[s],Math.floor((t+h-n)/r+1)}default:throw new Error("Unsupported AutoPad type")}else return Math.floor((t+a[s]+a[u]-d)/r+1)}},ms=class{static getShapeOfGemmResult(e,t,r,i,n){if(e.length!==2||r.length!==2)throw new Error("shape need to be of size 2");let a,s,u;t?(a=e[1],s=e[0]):(a=e[0],s=e[1]);let l=-1;if(i?(u=r[0],l=1):(u=r[1],l=0),r[l]!==s)throw new Error("dimension mismatch");if(a<=0||u<=0||s<=0)throw new Error("invalid shape specified");if(n&&!Lt.isValidBroadcast(n,[a,u]))throw new Error("gemm: invalid bias shape for broadcast");return[a,u,s]}},gs=-34028234663852886e22,ys=34028234663852886e22}),Ai,_s=q(()=>{te(),Ai=(e,t)=>new(Ir(t))(e)}),Oi,Mi,Bi,ws,Ri,bs,Ni,Di,Pi,$s,vs,ym=q(()=>{te(),tt(),Oi=new Map([["float32",32],["float16",16],["int32",32],["uint32",32],["int64",64],["uint64",64],["int8",8],["uint8",8],["int4",4],["uint4",4]]),Mi=(e,t)=>{if(t==="int32")return e;let r=Oi.get(t);if(!r)throw new Error(`WebNN backend does not support data type: ${t}`);let i=r/8;if(e.byteLength%i!==0)throw new Error(`Invalid Uint8Array length - must be a multiple of ${i}.`);let n=e.byteLength/i,a=new(Ir(t))(e.buffer,e.byteOffset,n);switch(t){case"int64":case"uint64":{let s=new Int32Array(n);for(let u=0;u<n;u++){let l=a[u];if(l>2147483647n||l<-2147483648n)throw new Error("Can not convert int64 data to int32 - value out of range.");s[u]=Number(l)}return new Uint8Array(s.buffer)}case"int8":case"uint8":case"uint32":{if(t==="uint32"&&a.some(u=>u>2147483647))throw new Error("Can not convert uint32 data to int32 - value out of range.");let s=Int32Array.from(a,Number);return new Uint8Array(s.buffer)}default:throw new Error(`Unsupported data conversion from ${t} to 'int32'`)}},Bi=(e,t)=>{if(t==="int32")return e;if(e.byteLength%4!==0)throw new Error("Invalid Uint8Array length - must be a multiple of 4 (int32).");let r=e.byteLength/4,i=new Int32Array(e.buffer,e.byteOffset,r);switch(t){case"int64":{let n=BigInt64Array.from(i,BigInt);return new Uint8Array(n.buffer)}case"uint64":{if(i.some(a=>a<0))throw new Error("Can not convert int32 data to uin64 - negative value found.");let n=BigUint64Array.from(i,BigInt);return new Uint8Array(n.buffer)}case"int8":{if(i.some(a=>a<-128||a>127))throw new Error("Can not convert int32 data to int8 - value out of range.");let n=Int8Array.from(i,Number);return new Uint8Array(n.buffer)}case"uint8":{if(i.some(n=>n<0||n>255))throw new Error("Can not convert int32 data to uint8 - value out of range.");return Uint8Array.from(i,Number)}case"uint32":{if(i.some(a=>a<0))throw new Error("Can not convert int32 data to uint32 - negative value found.");let n=Uint32Array.from(i,Number);return new Uint8Array(n.buffer)}default:throw new Error(`Unsupported data conversion from 'int32' to ${t}`)}},ws=1,Ri=()=>ws++,bs=new Map([["int8","int32"],["uint8","int32"],["uint32","int32"],["int64","int32"]]),Ni=(e,t)=>{let r=Oi.get(e);if(!r)throw new Error(`WebNN backend does not support data type: ${e}`);return t.length>0?Math.ceil(t.reduce((i,n)=>i*n)*r/8):0},Di=class{constructor(e){this.isDataConverted=!1;let{sessionId:t,context:r,tensor:i,dataType:n,shape:a,fallbackDataType:s}=e;this.sessionId=t,this.mlContext=r,this.mlTensor=i,this.dataType=n,this.tensorShape=a,this.fallbackDataType=s}get tensor(){return this.mlTensor}get type(){return this.dataType}get fallbackType(){return this.fallbackDataType}get shape(){return this.tensorShape}get byteLength(){return Ni(this.dataType,this.tensorShape)}destroy(){de("verbose",()=>"[WebNN] TensorWrapper.destroy"),this.mlTensor.destroy()}write(e){this.mlContext.writeTensor(this.mlTensor,e)}async read(e){if(this.fallbackDataType){let t=await this.mlContext.readTensor(this.mlTensor),r=Bi(new Uint8Array(t),this.dataType);if(e){(e instanceof ArrayBuffer?new Uint8Array(e):new Uint8Array(e.buffer,e.byteOffset,e.byteLength)).set(r);return}else return r.buffer}else return e?this.mlContext.readTensor(this.mlTensor,e):this.mlContext.readTensor(this.mlTensor)}canReuseTensor(e,t,r){return this.mlContext===e&&this.dataType===t&&this.tensorShape.length===r.length&&this.tensorShape.every((i,n)=>i===r[n])}setIsDataConverted(e){this.isDataConverted=e}},Pi=class{constructor(e,t){this.tensorManager=e,this.wrapper=t}get tensorWrapper(){return this.wrapper}releaseTensor(){this.tensorWrapper&&(this.tensorManager.releaseTensor(this.tensorWrapper),this.wrapper=void 0)}async ensureTensor(e,t,r,i){let n=this.tensorManager.getMLContext(e),a=this.tensorManager.getMLOpSupportLimits(e),s;if(!(a!=null&&a.input.dataTypes.includes(t))){if(s=bs.get(t),!s||(a==null?void 0:a.input.dataTypes.includes(s)))throw new Error(`WebNN backend does not support data type: ${t}`);de("verbose",()=>`[WebNN] TensorIdTracker.ensureTensor: fallback dataType from ${t} to ${s}`)}if(this.wrapper){if(this.wrapper.canReuseTensor(n,t,r))return this.wrapper.tensor;if(i){if(this.wrapper.byteLength!==Ni(t,r))throw new Error("Unable to copy data to tensor with different size.");this.activeUpload=new Uint8Array(await this.wrapper.read())}this.tensorManager.releaseTensor(this.wrapper)}let u=typeof MLTensorUsage>"u"?void 0:MLTensorUsage.READ|MLTensorUsage.WRITE;return this.wrapper=await this.tensorManager.getCachedTensor(e,t,r,u,!0,!0,s),i&&this.activeUpload&&(this.wrapper.write(this.activeUpload),this.activeUpload=void 0),this.wrapper.tensor}upload(e){let t=e;if(this.wrapper){if(this.wrapper.fallbackType)if(this.wrapper.fallbackType==="int32")t=Mi(e,this.wrapper.type),this.wrapper.setIsDataConverted(!0);else throw new Error(`Unsupported fallback data type: ${this.wrapper.fallbackType}`);if(e.byteLength===this.wrapper.byteLength){this.wrapper.write(t);return}else de("verbose",()=>"Data size does not match tensor size. Releasing tensor."),this.releaseTensor()}this.activeUpload?this.activeUpload.set(t):this.activeUpload=new Uint8Array(t)}async download(e){var t,r;if(this.activeUpload){let i=(t=this.wrapper)!=null&&t.isDataConverted?Bi(this.activeUpload,(r=this.wrapper)==null?void 0:r.type):this.activeUpload;if(e){e instanceof ArrayBuffer?new Uint8Array(e).set(i):new Uint8Array(e.buffer,e.byteOffset,e.byteLength).set(i);return}else return i.buffer}if(!this.wrapper)throw new Error("Tensor has not been created.");return e?this.wrapper.read(e):this.wrapper.read()}},$s=class{constructor(e){this.backend=e,this.tensorTrackersById=new Map,this.freeTensors=[],this.externalTensors=new Set}getMLContext(e){let t=this.backend.getMLContext(e);if(!t)throw new Error("MLContext not found for session.");return t}getMLOpSupportLimits(e){return this.backend.getMLOpSupportLimits(e)}reserveTensorId(){let e=Ri();return this.tensorTrackersById.set(e,new Pi(this)),e}releaseTensorId(e){let t=this.tensorTrackersById.get(e);t&&(this.tensorTrackersById.delete(e),t.tensorWrapper&&this.releaseTensor(t.tensorWrapper))}async ensureTensor(e,t,r,i,n){de("verbose",()=>`[WebNN] TensorManager.ensureTensor {tensorId: ${t}, dataType: ${r}, shape: ${i}, copyOld: ${n}}`);let a=this.tensorTrackersById.get(t);if(!a)throw new Error("Tensor not found.");return a.ensureTensor(e,r,i,n)}upload(e,t){let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");r.upload(t)}async download(e,t){de("verbose",()=>`[WebNN] TensorManager.download {tensorId: ${e}, dstBuffer: ${t==null?void 0:t.byteLength}}`);let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");return r.download(t)}releaseTensorsForSession(e){for(let t of this.freeTensors)t.sessionId===e&&t.destroy();this.freeTensors=this.freeTensors.filter(t=>t.sessionId!==e)}registerTensor(e,t,r,i){let n=this.getMLContext(e),a=Ri(),s=new Di({sessionId:e,context:n,tensor:t,dataType:r,shape:i});return this.tensorTrackersById.set(a,new Pi(this,s)),this.externalTensors.add(s),a}async getCachedTensor(e,t,r,i,n,a,s){let u=this.getMLContext(e);for(let[d,h]of this.freeTensors.entries())if(h.canReuseTensor(u,t,r)){de("verbose",()=>`[WebNN] Reusing tensor {dataType: ${t}, ${s?`fallbackDataType: ${s},`:""} shape: ${r}`);let c=this.freeTensors.splice(d,1)[0];return c.sessionId=e,c}de("verbose",()=>`[WebNN] MLContext.createTensor {dataType: ${t}, ${s?`fallbackDataType: ${s},`:""} shape: ${r}}`);let l=await u.createTensor({dataType:s??t,shape:r,dimensions:r,usage:i,writable:n,readable:a});return new Di({sessionId:e,context:u,tensor:l,dataType:t,shape:r,fallbackDataType:s})}releaseTensor(e){this.externalTensors.has(e)&&this.externalTensors.delete(e),this.freeTensors.push(e)}},vs=(...e)=>new $s(...e)}),tr,xs,Ts,_m=q(()=>{te(),vt(),_s(),ym(),tt(),tr=new Map([[1,"float32"],[10,"float16"],[6,"int32"],[12,"uint32"],[7,"int64"],[13,"uint64"],[22,"int4"],[21,"uint4"],[3,"int8"],[2,"uint8"],[9,"uint8"]]),xs=(e,t)=>{if(e===t)return!0;if(e===void 0||t===void 0)return!1;let r=Object.keys(e).sort(),i=Object.keys(t).sort();return r.length===i.length&&r.every((n,a)=>n===i[a]&&e[n]===t[n])},Ts=class{constructor(e){this.tensorManager=vs(this),this.mlContextBySessionId=new Map,this.sessionIdsByMLContext=new Map,this.mlContextCache=[],this.sessionGraphInputs=new Map,this.sessionGraphOutputs=new Map,this.temporaryGraphInputs=[],this.temporaryGraphOutputs=[],this.temporarySessionTensorIds=new Map,this.mlOpSupportLimitsBySessionId=new Map,Ci(e.logLevel,!!e.debug)}get currentSessionId(){if(this.activeSessionId===void 0)throw new Error("No active session");return this.activeSessionId}onRunStart(e){de("verbose",()=>`[WebNN] onRunStart {sessionId: ${e}}`),this.activeSessionId=e}onRunEnd(e){de("verbose",()=>`[WebNN] onRunEnd {sessionId: ${e}}`);let t=this.temporarySessionTensorIds.get(e);if(t){for(let r of t)de("verbose",()=>`[WebNN] releasing temporary tensor {tensorId: ${r}}`),this.tensorManager.releaseTensorId(r);this.temporarySessionTensorIds.delete(e),this.activeSessionId=void 0}}async createMLContext(e){if(e instanceof GPUDevice){let r=this.mlContextCache.findIndex(i=>i.gpuDevice===e);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext(e);return this.mlContextCache.push({gpuDevice:e,mlContext:i}),i}}else if(e===void 0){let r=this.mlContextCache.findIndex(i=>i.options===void 0&&i.gpuDevice===void 0);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext();return this.mlContextCache.push({mlContext:i}),i}}let t=this.mlContextCache.findIndex(r=>xs(r.options,e));if(t!==-1)return this.mlContextCache[t].mlContext;{let r=await navigator.ml.createContext(e);return this.mlContextCache.push({options:e,mlContext:r}),r}}registerMLContext(e,t){this.mlContextBySessionId.set(e,t);let r=this.sessionIdsByMLContext.get(t);r||(r=new Set,this.sessionIdsByMLContext.set(t,r)),r.add(e),this.mlOpSupportLimitsBySessionId.has(e)||this.mlOpSupportLimitsBySessionId.set(e,t.opSupportLimits()),this.temporaryGraphInputs.length>0&&(this.sessionGraphInputs.set(e,this.temporaryGraphInputs),this.temporaryGraphInputs=[]),this.temporaryGraphOutputs.length>0&&(this.sessionGraphOutputs.set(e,this.temporaryGraphOutputs),this.temporaryGraphOutputs=[])}onReleaseSession(e){this.sessionGraphInputs.delete(e),this.sessionGraphOutputs.delete(e);let t=this.mlContextBySessionId.get(e);if(!t)return;this.tensorManager.releaseTensorsForSession(e),this.mlContextBySessionId.delete(e),this.mlOpSupportLimitsBySessionId.delete(e);let r=this.sessionIdsByMLContext.get(t);if(r.delete(e),r.size===0){this.sessionIdsByMLContext.delete(t);let i=this.mlContextCache.findIndex(n=>n.mlContext===t);i!==-1&&this.mlContextCache.splice(i,1)}}getMLContext(e){return this.mlContextBySessionId.get(e)}getMLOpSupportLimits(e){return this.mlOpSupportLimitsBySessionId.get(e)}reserveTensorId(){return this.tensorManager.reserveTensorId()}releaseTensorId(e){de("verbose",()=>`[WebNN] releaseTensorId {tensorId: ${e}}`),this.tensorManager.releaseTensorId(e)}async ensureTensor(e,t,r,i,n){let a=tr.get(r);if(!a)throw new Error(`Unsupported ONNX data type: ${r}`);return this.tensorManager.ensureTensor(e??this.currentSessionId,t,a,i,n)}async createTemporaryTensor(e,t,r){de("verbose",()=>`[WebNN] createTemporaryTensor {onnxDataType: ${t}, shape: ${r}}`);let i=tr.get(t);if(!i)throw new Error(`Unsupported ONNX data type: ${t}`);let n=this.tensorManager.reserveTensorId();await this.tensorManager.ensureTensor(e,n,i,r,!1);let a=this.temporarySessionTensorIds.get(e);return a?a.push(n):this.temporarySessionTensorIds.set(e,[n]),n}uploadTensor(e,t){if(!_e().shouldTransferToMLTensor)throw new Error("Trying to upload to a MLTensor while shouldTransferToMLTensor is false");de("verbose",()=>`[WebNN] uploadTensor {tensorId: ${e}, data: ${t.byteLength}}`),this.tensorManager.upload(e,t)}async downloadTensor(e,t){return this.tensorManager.download(e,t)}createMLTensorDownloader(e,t){return async()=>{let r=await this.tensorManager.download(e);return Ai(r,t)}}registerMLTensor(e,t,r,i){let n=tr.get(r);if(!n)throw new Error(`Unsupported ONNX data type: ${r}`);let a=this.tensorManager.registerTensor(e,t,n,i);return de("verbose",()=>`[WebNN] registerMLTensor {tensor: ${t}, dataType: ${n}, dimensions: ${i}} -> {tensorId: ${a}}`),a}registerMLConstant(e,t,r,i,n,a,s=!1){if(!a)throw new Error("External mounted files are not available.");let u=e;e.startsWith("./")&&(u=e.substring(2));let l=a.get(u);if(!l)throw new Error(`File with name ${u} not found in preloaded files.`);if(t+r>l.byteLength)throw new Error("Out of bounds: data offset and length exceed the external file data size.");let d=l.slice(t,t+r).buffer,h;switch(n.dataType){case"float32":h=new Float32Array(d);break;case"float16":h=typeof Float16Array<"u"&&Float16Array.from?new Float16Array(d):new Uint16Array(d);break;case"int32":h=new Int32Array(d);break;case"uint32":h=new Uint32Array(d);break;case"int64":if(s){let c=Mi(new Uint8Array(d),"int64");h=new Int32Array(c.buffer),n.dataType="int32"}else h=new BigInt64Array(d);break;case"uint64":h=new BigUint64Array(d);break;case"int8":h=new Int8Array(d);break;case"int4":case"uint4":case"uint8":h=new Uint8Array(d);break;default:throw new Error(`Unsupported data type: ${n.dataType} in creating WebNN Constant from external data.`)}return de("verbose",()=>`[WebNN] registerMLConstant {dataType: ${n.dataType}, shape: ${n.shape}}} ${s?"(Note: it was int64 data type and registered to int32 as workaround)":""}`),i.constant(n,h)}registerGraphInput(e){this.temporaryGraphInputs.push(e)}registerGraphOutput(e){this.temporaryGraphOutputs.push(e)}isGraphInput(e,t){let r=this.sessionGraphInputs.get(e);return r?r.includes(t):!1}isGraphOutput(e,t){let r=this.sessionGraphOutputs.get(e);return r?r.includes(t):!1}isGraphInputOutputTypeSupported(e,t,r=!0){let i=tr.get(xt(t)),n=this.mlOpSupportLimitsBySessionId.get(e);return typeof i>"u"?!1:r?!!(n!=null&&n.input.dataTypes.includes(i)):!!(n!=null&&n.output.dataTypes.includes(i))}flush(){}}}),Ui=q(()=>{}),qi,Cr,Ar,Ss,ks,Li,Wi,Is,Es,wm=q(()=>{tt(),Ui(),qi=new Map([[64,250],[128,200],[256,200],[512,200],[2048,230],[4096,200],[8192,50],[16384,50],[32768,50],[65536,50],[131072,50],[262144,50],[524288,50],[1048576,50],[2097152,30],[4194304,20],[8388608,10],[12582912,10],[16777216,10],[26214400,15],[33554432,22],[44236800,2],[58982400,6],[67108864,6],[134217728,6],[167772160,6]]),Cr=[],Ar=e=>Math.ceil(Number(e)/16)*16,Ss=e=>{for(let t=0;t<Cr.length;t++){let r=Cr[t];if(e<=r)return r}return Math.ceil(e/16)*16},ks=1,Li=()=>ks++,Wi=async(e,t,r,i)=>{let n=Ar(r),a=e.device.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{let s=e.getCommandEncoder();e.endComputePass(),s.copyBufferToBuffer(t,0,a,0,n),e.flush(),await a.mapAsync(GPUMapMode.READ);let u=a.getMappedRange();if(i){let l=i();return l.set(new Uint8Array(u,0,r)),l}else return new Uint8Array(u.slice(0,r))}finally{a.destroy()}},Is=class{constructor(e){this.backend=e,this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.buffersPending=[],this.capturedPendingBuffers=new Map;for(let[t]of qi)Cr.push(t),this.freeBuffers.set(t,[]),this.freeUniformBuffers.set(t,[]);this.sessionCount=0}upload(e,t){let r=t.buffer,i=t.byteOffset,n=t.byteLength,a=Ar(n),s=this.storageCache.get(e);if(!s)throw new Error("gpu data for uploading does not exist");if(Number(s.originalSize)!==n)throw new Error(`inconsistent data size. gpu data size=${s.originalSize}, data size=${n}`);let u=this.backend.device.createBuffer({mappedAtCreation:!0,size:a,usage:GPUBufferUsage.MAP_WRITE|GPUBufferUsage.COPY_SRC}),l=u.getMappedRange();new Uint8Array(l).set(new Uint8Array(r,i,n)),u.unmap();let d=this.backend.device.createCommandEncoder();d.copyBufferToBuffer(u,0,s.gpuData.buffer,0,a),this.backend.device.queue.submit([d.finish()]),u.destroy(),de("verbose",()=>`[WebGPU] GpuDataManager.upload(id=${e})`)}memcpy(e,t){let r=this.storageCache.get(e);if(!r)throw new Error("source gpu data for memcpy does not exist");let i=this.storageCache.get(t);if(!i)throw new Error("destination gpu data for memcpy does not exist");if(r.originalSize!==i.originalSize)throw new Error("inconsistent source and destination gpu data size");let n=Ar(r.originalSize),a=this.backend.getCommandEncoder();this.backend.endComputePass(),a.copyBufferToBuffer(r.gpuData.buffer,0,i.gpuData.buffer,0,n)}registerExternalBuffer(e,t,r){let i;if(r){if(i=r[0],e===r[1])return de("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, buffer is the same, skip.`),i;if(this.backend.capturedCommandList.has(this.backend.currentSessionId))throw new Error(`Registering a different external buffer under graph capture mode is not supported yet.
             Please use the previous external buffer!`)}else i=Li();return this.storageCache.set(i,{gpuData:{id:i,type:0,buffer:e},originalSize:t}),de("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, registered.`),i}unregisterExternalBuffer(e){e!==void 0&&(this.storageCache.delete(e),de("verbose",()=>`[WebGPU] GpuDataManager.unregisterExternalBuffer() => id=${e}`))}create(e,t=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST){let r=Ss(e),i,n=(t&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE,a=(t&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM;if(n||a){let u=(n?this.freeBuffers:this.freeUniformBuffers).get(r);u?u.length>0?i=u.pop():i=this.backend.device.createBuffer({size:r,usage:t}):i=this.backend.device.createBuffer({size:r,usage:t})}else i=this.backend.device.createBuffer({size:r,usage:t});let s={id:Li(),type:0,buffer:i};return this.storageCache.set(s.id,{gpuData:s,originalSize:Number(e)}),de("verbose",()=>`[WebGPU] GpuDataManager.create(size=${e}) => id=${s.id}`),s}get(e){var t;return(t=this.storageCache.get(e))==null?void 0:t.gpuData}release(e){let t=typeof e=="bigint"?Number(e):e,r=this.storageCache.get(t);if(!r){if(this.storageCache.size===0)return 0;throw new Error("releasing data does not exist")}return de("verbose",()=>`[WebGPU] GpuDataManager.release(id=${t}), gpuDataId=${r.gpuData.id}`),this.storageCache.delete(t),this.buffersPending.push(r.gpuData.buffer),r.originalSize}async download(e,t){let r=this.storageCache.get(Number(e));if(!r)throw new Error("data does not exist");await Wi(this.backend,r.gpuData.buffer,r.originalSize,t)}refreshPendingBuffers(){if(this.buffersPending.length!==0)if(this.backend.sessionStatus==="default"){for(let e of this.buffersPending){let t=qi.get(e.size);if((e.usage&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE){let r=this.freeBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else if((e.usage&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM){let r=this.freeUniformBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else e.destroy()}this.buffersPending=[]}else{let e=this.capturedPendingBuffers.get(this.backend.currentSessionId);e||(e=[],this.capturedPendingBuffers.set(this.backend.currentSessionId,e));for(let t of this.buffersPending)e.push(t);this.buffersPending=[]}}dispose(){this.freeBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.freeUniformBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache.forEach(e=>{e.gpuData.buffer.destroy()}),this.capturedPendingBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.capturedPendingBuffers=new Map}onCreateSession(){this.sessionCount+=1}onReleaseSession(e){let t=this.capturedPendingBuffers.get(e);t&&(t.forEach(r=>{r.destroy()}),this.capturedPendingBuffers.delete(e)),this.sessionCount-=1,this.sessionCount===0&&(de("warning",()=>"[WebGPU] Clearing webgpu buffer cache"),this.storageCache.forEach(r=>{r.gpuData.buffer.destroy()}),this.storageCache=new Map)}},Es=(...e)=>new Is(...e)}),zs,he,xe=q(()=>{zs=class{constructor(e){Object.assign(this,e)}get cacheKey(){return this.key||(this.key=Object.getOwnPropertyNames(this).sort().map(e=>`${this[e]}`).join(";")),this.key}},he=e=>new zs(e)}),Wt,Or,ke,ze,Y,ve,Vi,Vt,ot,Z,rr,R,K,Cs,Gi,As,Os,ne=q(()=>{te(),re(),Wt=64,Or=(e,t)=>{if(t===3)throw new Error("vec3 has same alignment as vec4, use vec4 instead");switch(Number(e)){case 10:return t>1?`vec${t}<f16>`:"f16";case 1:return t>1?`vec${t}<f32>`:"f32";case 6:return t>1?`vec${t}<i32>`:"i32";case 12:return t>1?`vec${t}<u32>`:"u32";case 7:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","i32"];case 13:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","u32"];case 9:if(t!==4)throw new Error("bool must be vec4");return["u32","vec4<bool>"];case 22:return"i32";case 21:return"u32";default:throw new Error(`Unknown data type: ${e}`)}},ke=(e,t=1)=>{let r=Or(e,t);return typeof r=="string"?r:r[0]},ze=(e,t=1)=>{let r=Or(e,t);return typeof r=="string"?r:r[1]},Y=(...e)=>{let t=[];return e.forEach(r=>{r.length!==0&&t.push({type:12,data:r},{type:12,data:O.computeStrides(r)})}),t},ve=e=>e%4===0?4:e%2===0?2:1,Vi=(e="f32",t,r="0")=>!t||t===1?`${e}(${r})`:`vec${t}<${e}>(${r})`,Vt=(e,t,r)=>e==="f32"?r:t===1?`f32(${r})`:`vec${t}<f32>(${r})`,ot=(e,t)=>t===4?`(${e}.x + ${e}.y + ${e}.z + ${e}.w)`:t===2?`(${e}.x + ${e}.y)`:t===3?`(${e}.x + ${e}.y + ${e}.z)`:e,Z=(e,t,r,i)=>e.startsWith("uniforms.")&&r>4?typeof t=="string"?i==="f16"?`${e}[(${t}) / 8][(${t}) % 8 / 4][(${t}) % 8 % 4]`:`${e}[(${t}) / 4][(${t}) % 4]`:i==="f16"?`${e}[${Math.floor(t/8)}][${Math.floor(t%8/4)}][${t%8%4}]`:`${e}[${Math.floor(t/4)}][${t%4}]`:r>1?`${e}[${t}]`:e,rr=(e,t,r,i,n)=>{let a=typeof r=="number",s=a?r:r.length,u=[...new Array(s).keys()],l=s<2?"u32":s<=4?`vec${s}<u32>`:`array<u32, ${s}>`,d=Or(t,n),h=typeof d=="string"?d:d[1],c=typeof d=="string"?d:d[0],m={indices:l,value:h,storage:c,tensor:t},y=P=>typeof P=="string"?P:`${P}u`,_={offsetToIndices:!1,indicesToOffset:!1,broadcastedIndicesToOffset:!1,set:!1,setByIndices:!1,get:!1,getByIndices:!1},w=a?"uniforms.":"",T=`${w}${e}_shape`,$=`${w}${e}_strides`,b="";for(let P=0;P<s-1;P++)b+=`
    let dim${P} = current / ${Z($,P,s)};
    let rest${P} = current % ${Z($,P,s)};
    indices[${P}] = dim${P};
    current = rest${P};
    `;b+=`indices[${s-1}] = current;`;let I=s<2?"":`
  fn o2i_${e}(offset: u32) -> ${m.indices} {
    var indices: ${m.indices};
    var current = offset;
    ${b}
    return indices;
  }`,k=P=>(_.offsetToIndices=!0,s<2?P:`o2i_${e}(${P})`),E=[];if(s>=2)for(let P=s-1;P>=0;P--)E.push(`${Z($,P,s)} * (indices[${P}])`);let C=s<2?"":`
  fn i2o_${e}(indices: ${m.indices}) -> u32 {
    return ${E.join("+")};
  }`,A=P=>(_.indicesToOffset=!0,s<2?P:`i2o_${e}(${P})`),x=(...P)=>s===0?"0u":`${m.indices}(${P.map(y).join(",")})`,N=(P,U)=>s<2?`${P}`:`${Z(P,U,s)}`,D=(P,U,J)=>s<2?`${P}=${J};`:`${Z(P,U,s)}=${J};`,H={},G=(P,U)=>{_.broadcastedIndicesToOffset=!0;let J=`${U.name}broadcastedIndicesTo${e}Offset`;if(J in H)return`${J}(${P})`;let ee=[];for(let $e=s-1;$e>=0;$e--){let pt=U.indicesGet("outputIndices",$e+U.rank-s);ee.push(`${N($,$e)} * (${pt} % ${N(T,$e)})`)}return H[J]=`fn ${J}(outputIndices: ${U.type.indices}) -> u32 {
             return ${ee.length>0?ee.join("+"):"0u"};
           }`,`${J}(${P})`},Q=(P,U)=>(()=>{if(m.storage===m.value)return`${e}[${P}]=${U};`;if(m.storage==="vec2<u32>"&&m.value==="i32")return`${e}[${P}]=vec2<u32>(u32(${U}), select(0u, 0xFFFFFFFFu, ${U} < 0));`;if(m.storage==="vec2<u32>"&&m.value==="u32")return`${e}[${P}]=vec2<u32>(u32(${U}), 0u);`;if(m.storage==="u32"&&m.value==="vec4<bool>")return`${e}[${P}]=dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(${U}));`;throw new Error(`not supported combination of storage type ${m.storage} and value type ${m.value} yet`)})(),M=P=>(()=>{if(m.storage===m.value)return`${e}[${P}]`;if(m.storage==="vec2<u32>"&&m.value==="i32")return`i32(${e}[${P}].x)`;if(m.storage==="vec2<u32>"&&m.value==="u32")return`u32(${e}[${P}].x)`;if(m.storage==="u32"&&m.value==="vec4<bool>")return`vec4<bool>(bool(${e}[${P}] & 0xFFu), bool(${e}[${P}] & 0xFF00u), bool(${e}[${P}] & 0xFF0000u), bool(${e}[${P}] & 0xFF000000u))`;throw new Error(`not supported combination of storage type ${m.storage} and value type ${m.value} yet`)})(),j=s<2?"":`
  fn get_${e}ByIndices(indices: ${m.indices}) -> ${h} {
    return ${M(`i2o_${e}(indices)`)};
  }`,F=s<2?"":(()=>{let P=u.map(J=>`d${J}: u32`).join(", "),U=u.map(J=>`d${J}`).join(", ");return`
  fn get_${e}(${P}) -> ${h} {
    return get_${e}ByIndices(${x(U)});
  }`})(),X=(...P)=>{if(P.length!==s)throw new Error(`indices length must be ${s}`);let U=P.map(y).join(",");return s===0?M("0u"):s===1?M(U[0]):(_.get=!0,_.getByIndices=!0,_.indicesToOffset=!0,`get_${e}(${U})`)},le=P=>s<2?M(P):(_.getByIndices=!0,_.indicesToOffset=!0,`get_${e}ByIndices(${P})`),L=s<2?"":`
  fn set_${e}ByIndices(indices: ${m.indices}, value: ${h}) {
    ${Q(`i2o_${e}(indices)`,"value")}
  }`,ge=s<2?"":(()=>{let P=u.map(J=>`d${J}: u32`).join(", "),U=u.map(J=>`d${J}`).join(", ");return`
  fn set_${e}(${P}, value: ${h}) {
    set_${e}ByIndices(${x(U)}, value);
  }`})();return{impl:()=>{let P=[],U=!1;return _.offsetToIndices&&(P.push(I),U=!0),_.indicesToOffset&&(P.push(C),U=!0),_.broadcastedIndicesToOffset&&(Object.values(H).forEach(J=>P.push(J)),U=!0),_.set&&(P.push(ge),U=!0),_.setByIndices&&(P.push(L),U=!0),_.get&&(P.push(F),U=!0),_.getByIndices&&(P.push(j),U=!0),!a&&U&&P.unshift(`const ${T} = ${m.indices}(${r.join(",")});`,`const ${$} = ${m.indices}(${O.computeStrides(r).join(",")});`),P.join(`
`)},type:m,offsetToIndices:k,indicesToOffset:A,broadcastedIndicesToOffset:G,indices:x,indicesGet:N,indicesSet:D,set:(...P)=>{if(P.length!==s+1)throw new Error(`indices length must be ${s}`);let U=P[s];if(typeof U!="string")throw new Error("value must be string");let J=P.slice(0,s).map(y).join(",");return s===0?Q("0u",U):s===1?Q(J[0],U):(_.set=!0,_.setByIndices=!0,_.indicesToOffset=!0,`set_${e}(${J}, ${U})`)},setByOffset:Q,setByIndices:(P,U)=>s<2?Q(P,U):(_.setByIndices=!0,_.indicesToOffset=!0,`set_${e}ByIndices(${P}, ${U});`),get:X,getByOffset:M,getByIndices:le,usage:i,name:e,strides:$,shape:T,rank:s}},R=(e,t,r,i=1)=>rr(e,t,r,"input",i),K=(e,t,r,i=1)=>rr(e,t,r,"output",i),Cs=(e,t,r)=>rr(e,t,r,"atomicOutput",1),Gi=(e,t,r,i=1)=>rr(e,t,r,"internal",i),As=class{constructor(e,t){this.normalizedDispatchGroup=e,this.limits=t,this.internalVariables=[],this.variables=[],this.uniforms=[],this.variableIndex=0}guardAgainstOutOfBoundsWorkgroupSizes(e){return`if (global_idx >= ${typeof e=="number"?`${e}u`:e}) { return; }`}mainStart(e=Wt){let t=typeof e=="number"?e:e[0],r=typeof e=="number"?1:e[1],i=typeof e=="number"?1:e[2];if(t>this.limits.maxComputeWorkgroupSizeX||r>this.limits.maxComputeWorkgroupSizeY||i>this.limits.maxComputeWorkgroupSizeZ)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup size [${this.limits.maxComputeWorkgroupSizeX}, ${this.limits.maxComputeWorkgroupSizeY}, ${this.limits.maxComputeWorkgroupSizeZ}].`);if(t*r*i>this.limits.maxComputeInvocationsPerWorkgroup)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup invocations ${this.limits.maxComputeInvocationsPerWorkgroup}.`);let n=this.normalizedDispatchGroup[1]===1&&this.normalizedDispatchGroup[2]===1,a=n?`@builtin(global_invocation_id) global_id : vec3<u32>,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(local_invocation_id) local_id : vec3<u32>`:`@builtin(global_invocation_id) global_id : vec3<u32>,
                                             @builtin(local_invocation_id) local_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(num_workgroups) num_workgroups : vec3<u32>`,s=n?`let global_idx = global_id.x;
         let workgroup_index = workgroup_id.x;`:`let workgroup_index = workgroup_id.z * num_workgroups[0] * num_workgroups[1] +
             workgroup_id.y * num_workgroups[0] + workgroup_id.x;
         let global_idx = workgroup_index * ${t*r*i}u + local_idx;`;return`@compute @workgroup_size(${t}, ${r}, ${i})
  fn main(${a}) {
    ${s}
  `}appendVariableUniforms(e){e.rank!==0&&(e.shape.startsWith("uniforms.")&&this.uniforms.push({name:e.shape.replace("uniforms.",""),type:"u32",length:e.rank}),e.strides.startsWith("uniforms.")&&this.uniforms.push({name:e.strides.replace("uniforms.",""),type:"u32",length:e.rank}))}declareVariable(e,t){if(e.usage==="internal")throw new Error("cannot use internal variable with declareVariable(). use registerInternalVariables() instead.");this.variables.push(e),this.appendVariableUniforms(e);let r=e.usage==="input"?"read":"read_write",i=e.usage==="atomicOutput"?"atomic<i32>":e.type.storage;return`@group(0) @binding(${t}) var<storage, ${r}> ${e.name}: array<${i}>;`}declareVariables(...e){return e.map(t=>this.declareVariable(t,this.variableIndex++)).join(`
`)}registerInternalVariable(e){if(e.usage!=="internal")throw new Error("cannot use input or output variable with registerInternalVariable(). use declareVariables() instead.");this.internalVariables.push(e),this.appendVariableUniforms(e)}registerInternalVariables(...e){return e.forEach(t=>this.registerInternalVariable(t)),this}registerUniform(e,t,r=1){return this.uniforms.push({name:e,type:t,length:r}),this}registerUniforms(e){return this.uniforms=this.uniforms.concat(e),this}uniformDeclaration(){if(this.uniforms.length===0)return"";let e=[];for(let{name:t,type:r,length:i}of this.uniforms)if(i&&i>4)r==="f16"?e.push(`@align(16) ${t}:array<mat2x4<${r}>, ${Math.ceil(i/8)}>`):e.push(`${t}:array<vec4<${r}>, ${Math.ceil(i/4)}>`);else{let n=i==null||i===1?r:`vec${i}<${r}>`;e.push(`${t}:${n}`)}return`
      struct Uniforms { ${e.join(", ")} };
      @group(0) @binding(${this.variableIndex}) var<uniform> uniforms: Uniforms;`}get additionalImplementations(){return this.uniformDeclaration()+this.variables.map(e=>e.impl()).join(`
`)+this.internalVariables.map(e=>e.impl()).join(`
`)}get variablesInfo(){if(this.uniforms.length===0)return;let e=t=>[12,10,1,6][["u32","f16","f32","i32"].indexOf(t)];return this.uniforms.map(t=>[e(t.type),t.length??1])}},Os=(e,t)=>new As(e,t)}),Ms,Hi,Bs,Rs,Ns,Ds,Re,Ps,Us,ut=q(()=>{te(),re(),xe(),ne(),Ms=(e,t)=>{if(!e||e.length!==1)throw new Error("Transpose requires 1 input.");if(t.length!==0&&t.length!==e[0].dims.length)throw new Error(`perm size ${t.length} does not match input rank ${e[0].dims.length}`)},Hi=(e,t)=>t.length!==0?t:[...new Array(e).keys()].reverse(),Bs=(e,t)=>O.sortBasedOnPerm(e,Hi(e.length,t)),Rs=(e,t,r,i)=>{let n=`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`;for(let a=0;a<t;++a)n+=`a[${e[a]}]=i[${a}];`;return n+="return a;}"},Ns=(e,t)=>{let r=[],i=[];for(let n=0;n<e.length;++n)e[n]!==1&&r.push(e[n]),e[t[n]]!==1&&i.push(t[n]);return{newShape:r,newPerm:i}},Ds=(e,t)=>{let r=0;for(let i=0;i<e.length;++i)if(t[e[i]]!==1){if(e[i]<r)return!1;r=e[i]}return!0},Re=(e,t)=>{let r=e.dataType,i=e.dims.length,n=Hi(i,t),a=Bs(e.dims,n),s=e.dims,u=a,l=i<2||Ds(n,e.dims),d;if(l)return d=_=>{let w=R("input",r,s,4),T=K("output",r,u,4);return`
  ${_.registerUniform("output_size","u32").declareVariables(w,T)}
  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    output[global_idx] = input[global_idx];
  }`},{name:"TransposeCopy",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let _=O.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(_/64/4)},programUniforms:[{type:12,data:Math.ceil(_/4)}]}},getShaderSource:d};let{newShape:h,newPerm:c}=Ns(e.dims,n),m=O.areEqual(c,[2,3,1]),y=O.areEqual(c,[3,1,2]);if(h.length===2||m||y){s=m?[h[0],h[1]*h[2]]:y?[h[0]*h[1],h[2]]:h,u=[s[1],s[0]];let _=16;return d=w=>{let T=R("a",r,s.length),$=K("output",r,u.length);return`
  ${w.registerUniform("output_size","u32").declareVariables(T,$)}
  var<workgroup> tile : array<array<${$.type.value}, ${_+1}>, ${_}>;
  ${w.mainStart([_,_,1])}
    let stride = (uniforms.output_shape[1] - 1) / ${_} + 1;
    let workgroup_id_x = workgroup_index % stride;
    let workgroup_id_y = workgroup_index / stride;
    let input_col = workgroup_id_y * ${_}u + local_id.x;
    let input_row = workgroup_id_x * ${_}u + local_id.y;
    if (input_row < uniforms.a_shape[0] && input_col < uniforms.a_shape[1]) {
      tile[local_id.y][local_id.x] = ${T.getByIndices(`${T.type.indices}(input_row, input_col)`)};
    }
    workgroupBarrier();

    let output_col = workgroup_id_x * ${_}u + local_id.x;
    let output_row = workgroup_id_y * ${_}u + local_id.y;
    if (output_row < uniforms.output_shape[0] && output_col < uniforms.output_shape[1]) {
      ${$.setByIndices(`${$.type.indices}(output_row, output_col)`,"tile[local_id.x][local_id.y]")}
    }
  }`},{name:"TransposeShared",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let w=O.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(u[1]/_),y:Math.ceil(u[0]/_)},programUniforms:[{type:12,data:w},...Y(s,u)]}},getShaderSource:d}}return d=_=>{let w=R("a",r,s.length),T=K("output",r,u.length);return`
  ${_.registerUniform("output_size","u32").declareVariables(w,T)}

  ${Rs(n,i,w,T)}

  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${T.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${T.setByOffset("global_idx",w.getByIndices("aIndices"))}
  }`},{name:"Transpose",shaderCache:{hint:`${t}`,inputDependencies:["rank"]},getRunData:()=>{let _=O.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(_/64)},programUniforms:[{type:12,data:_},...Y(s,u)]}},getShaderSource:d}},Ps=(e,t)=>{Ms(e.inputs,t.perm),e.compute(Re(e.inputs[0],t.perm))},Us=e=>he({perm:e.perm})}),qs,Ls,Ws,Vs,Gs,Hs,Fs,js,Ks,Qs,We,Zs,Ys,Xs,Js,eo,to,ro,io,no,ao,bm=q(()=>{te(),re(),ne(),ji(),ut(),qs={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate * candidate",logSumExp:"bestValue + exp(candidate)",l1:"bestValue + abs(candidate)",l2:"bestValue + candidate * candidate",logSum:"bestValue + candidate"},Ls={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate",logSumExp:"bestValue + candidate",l1:"bestValue + candidate",l2:"bestValue + candidate",logSum:"bestValue + candidate"},Ws={max:"_A[offset]",min:"_A[offset]",mean:"0",sum:"0",prod:"1",sumSquare:"0",logSumExp:"0",l1:"0",l2:"0",logSum:"0"},Vs={max:"bestValue",min:"bestValue",sum:"bestValue",prod:"bestValue",sumSquare:"bestValue",logSumExp:"log(bestValue)",l1:"bestValue",l2:"sqrt(bestValue)",logSum:"log(bestValue)"},Gs=(e,t)=>{let r=[];for(let i=t-e;i<t;++i)r.push(i);return r},Hs=(e,t)=>{let r=[],i=e.length;for(let a=0;a<i;a++)t.indexOf(a)===-1&&r.push(e[a]);let n=t.map(a=>e[a]);return[r,n]},Fs=(e,t)=>{let r=e.length+t.length,i=[],n=0;for(let a=0;a<r;a++)t.indexOf(a)===-1?i.push(e[n++]):i.push(1);return i},js=(e,t)=>{for(let r=0;r<e.length;++r)if(e[e.length-r-1]!==t-1-r)return!1;return!0},Ks=(e,t)=>{let r=[];if(!js(e,t)){for(let i=0;i<t;++i)e.indexOf(i)===-1&&r.push(i);e.forEach(i=>r.push(i))}return r},Qs=(e,t,r,i,n,a,s)=>{let u=r[0].dims,l=O.size(a),d=O.size(s),h=R("_A",r[0].dataType,u),c=K("output",n,a),m=64;l===1&&(m=256);let y=`
          var<workgroup> aBestValues : array<f32, ${m}>;
       `,_=w=>`
        ${w.registerUniform("reduceSize","u32").declareVariables(h,c)}
        ${y}
        fn DIV_CEIL(a : u32, b : u32) -> u32 {
          return ((a - 1u) / b + 1u);
         }
         ${w.mainStart(m)}

          let outputIndex = global_idx / ${m};
          let offset = outputIndex * uniforms.reduceSize;

          var bestValue = f32(${Ws[i]});
          let Length = uniforms.reduceSize;
          for (var k = local_idx; k < Length; k = k + ${m}) {
           let candidate = f32(${h.getByOffset("offset + k")});
           bestValue = ${qs[i]};
          }
          aBestValues[local_idx] = bestValue;
          workgroupBarrier();

         var reduceSize = min(Length, ${m}u);
         for (var currentSize = reduceSize / 2u; reduceSize > 1u;
             currentSize = reduceSize / 2u) {
           let interval = DIV_CEIL(reduceSize, 2u);
           if (local_idx < currentSize) {
            let candidate = aBestValues[local_idx + interval];
            bestValue = ${Ls[i]};
            aBestValues[local_idx] = bestValue;
           }
           reduceSize = interval;
           workgroupBarrier();
         }

         if (local_idx == 0u) {
          ${c.setByOffset("outputIndex",`${i==="mean"?`${c.type.storage}(bestValue / f32(uniforms.reduceSize))`:`${c.type.storage}(${Vs[i]})`}`)};
         }
        }`;return{name:e,shaderCache:{hint:`${t};${m}`,inputDependencies:["type"]},getShaderSource:_,getRunData:()=>({outputs:[{dims:a,dataType:n}],dispatchGroup:{x:l},programUniforms:[{type:12,data:d}]})}},We=(e,t,r,i)=>{let n=e.inputs.length===1?r:Fi(e.inputs,r),a=n.axes;a.length===0&&!n.noopWithEmptyAxes&&(a=e.inputs[0].dims.map((y,_)=>_));let s=O.normalizeAxes(a,e.inputs[0].dims.length),u=s,l=e.inputs[0],d=Ks(u,e.inputs[0].dims.length);d.length>0&&(l=e.compute(Re(e.inputs[0],d),{inputs:[0],outputs:[-1]})[0],u=Gs(u.length,l.dims.length));let[h,c]=Hs(l.dims,u),m=h;n.keepDims&&(m=Fs(h,s)),e.compute(Qs(t,n.cacheKey,[l],i,e.inputs[0].dataType,m,c),{inputs:[l]})},Zs=(e,t)=>{We(e,"ReduceMeanShared",t,"mean")},Ys=(e,t)=>{We(e,"ReduceL1Shared",t,"l1")},Xs=(e,t)=>{We(e,"ReduceL2Shared",t,"l2")},Js=(e,t)=>{We(e,"ReduceLogSumExpShared",t,"logSumExp")},eo=(e,t)=>{We(e,"ReduceMaxShared",t,"max")},to=(e,t)=>{We(e,"ReduceMinShared",t,"min")},ro=(e,t)=>{We(e,"ReduceProdShared",t,"prod")},io=(e,t)=>{We(e,"ReduceSumShared",t,"sum")},no=(e,t)=>{We(e,"ReduceSumSquareShared",t,"sumSquare")},ao=(e,t)=>{We(e,"ReduceLogSumShared",t,"logSum")}}),Ve,so,Mr,Fi,Ge,oo,uo,lo,po,co,ho,fo,mo,go,yo,He,_o,wo,bo,$o,vo,xo,To,So,ko,Io,ji=q(()=>{te(),re(),xe(),ne(),bm(),Ve=e=>{if(!e||e.length===0||e.length>2)throw new Error("Reduce op requires 1 or 2 inputs.");if(e.length===2&&e[1].dims.length!==1)throw new Error("Invalid axes input dims.")},so=e=>["","",`var value = ${e.getByIndices("input_indices")};`,""],Mr=(e,t,r,i,n,a,s=!1,u=!1)=>{let l=[],d=r[0].dims,h=d.length,c=O.normalizeAxes(n,h),m=!u&&c.length===0;d.forEach((w,T)=>{m||c.indexOf(T)>=0?s&&l.push(1):l.push(w)});let y=l.length,_=O.size(l);return{name:e,shaderCache:t,getShaderSource:w=>{let T=[],$=R("_A",r[0].dataType,h),b=K("output",a,y),I=i($,b,c),k=I[2];for(let E=0,C=0;E<h;E++)m||c.indexOf(E)>=0?(s&&C++,k=`for(var j${E}: u32 = 0; j${E} < ${d[E]}; j${E}++) {
                  ${I[2].includes("last_index")?`let last_index = j${E};`:""}
                  ${$.indicesSet("input_indices",E,`j${E}`)}
                  ${k}
                }`):(T.push(`${$.indicesSet("input_indices",E,b.indicesGet("output_indices",C))};`),C++);return`

        ${w.registerUniform("output_size","u32").declareVariables($,b)}

        ${w.mainStart()}
          ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          var input_indices: ${$.type.indices};
          let output_indices = ${b.offsetToIndices("global_idx")};

          ${T.join(`
`)}
          ${I[0]}       // init ops for reduce max/min
          ${I[1]}
          ${k}
          ${I[3]}
          ${I.length===4?b.setByOffset("global_idx","value"):I.slice(4).join(`
`)}
        }`},getRunData:()=>({outputs:[{dims:l,dataType:a}],dispatchGroup:{x:Math.ceil(_/64)},programUniforms:[{type:12,data:_},...Y(d,l)]})}},Fi=(e,t)=>{let r=[];return e[1].dims[0]>0&&e[1].getBigInt64Array().forEach(i=>r.push(Number(i))),he({axes:r,keepDims:t.keepDims,noopWithEmptyAxes:t.noopWithEmptyAxes})},Ge=(e,t,r,i)=>{let n=e.inputs,a=n.length===1?r:Fi(n,r);e.compute(Mr(t,{hint:a.cacheKey,inputDependencies:["rank"]},[n[0]],a.noopWithEmptyAxes&&a.axes.length===0?so:i,a.axes,n[0].dataType,a.keepDims,a.noopWithEmptyAxes),{inputs:[0]})},oo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceLogSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,"value = log(value);"])},uo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceL1",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += abs(${r.getByIndices("input_indices")});`,""])},lo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceL2",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += (t * t);`,"value = sqrt(value);"])},po=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceLogSumExp",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += exp(${r.getByIndices("input_indices")});`,"value = log(value);"])},co=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceMax",t,(r,i,n)=>{let a=[];for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&a.push(r.indicesSet("input_indices",s,0));return[`${a.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = max(value, ${r.getByIndices("input_indices")});`,""]})},ho=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceMean",t,(r,i,n)=>{let a=1;for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&(a*=e.inputs[0].dims[s]);return["var sum = f32(0);","",`sum += f32(${r.getByIndices("input_indices")});`,`let value = ${i.type.value}(sum / ${a});`]})},fo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceMin",t,(r,i,n)=>{let a=[];for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&a.push(`input_indices[${s}] = 0;`);return[`${a.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = min(value, ${r.getByIndices("input_indices")});`,""]})},mo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceProd",t,(r,i)=>[`var value = ${i.type.storage}(1);`,"",`value *= ${r.getByIndices("input_indices")};`,""])},go=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,""])},yo=(e,t)=>{Ve(e.inputs),Ge(e,"ReduceSumSquare",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += t * t;`,""])},He=(e,t,r)=>{if(t.length===0)return r;let i=1,n=1;for(let a=0;a<t.length;a++)t.indexOf(a)===-1?i*=e[a]:n*=e[a];return n<32&&i>1024},_o=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?ho(e,t):Zs(e,t)},wo=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?uo(e,t):Ys(e,t)},bo=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?lo(e,t):Xs(e,t)},$o=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?po(e,t):Js(e,t)},vo=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?co(e,t):eo(e,t)},xo=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?fo(e,t):to(e,t)},To=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?mo(e,t):ro(e,t)},So=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?go(e,t):io(e,t)},ko=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?yo(e,t):no(e,t)},Io=(e,t)=>{He(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?oo(e,t):ao(e,t)}}),Ki,Eo,zo,Qi,$m=q(()=>{te(),xe(),ji(),Ki=e=>{if(!e||e.length===0||e.length>2)throw new Error("ArgMinMaxOp op requires 1 or 2 inputs.");if(e[0].dataType!==1)throw new Error("Invalid input type.")},Eo=(e,t)=>{Ki(e.inputs);let r=(i,n,a)=>{let s=[];for(let u=0;u<i.rank;u++)(a.indexOf(u)>=0||a.length===0)&&s.push(`input_indices[${u}] = 0;`);return[`${s.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?"<=":"<"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",n.setByOffset("global_idx","best_index")]};e.compute(Mr("ArgMin",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},zo=(e,t)=>{Ki(e.inputs);let r=(i,n,a)=>{let s=[];for(let u=0;u<i.rank;u++)(a.indexOf(u)>=0||a.length===0)&&s.push(`input_indices[${u}] = 0;`);return[`${s.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?">=":">"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",n.setByOffset("global_idx","best_index")]};e.compute(Mr("argMax",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},Qi=e=>he(e)}),Co,Br,Ao,Oo,Mo,ir,Bo,Ro,Zi=q(()=>{te(),re(),Ui(),ne(),Co=(e,t)=>{let r=e[0],i=e[1],n=e[2],a=e[3],s=e[4],u=e[5];if(s&&u)throw new Error("Attention cannot have both past and attention_bias");if(r.dims.length!==3)throw new Error('Input "input" must have 3 dimensions');let l=r.dims[0],d=r.dims[1],h=r.dims[2];if(n.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimensions');if(i.dims.length!==2)throw new Error('Input "weights" is expected to have 2 dimensions');if(i.dims[0]!==h)throw new Error("Input 1 dimension 0 should have same length as dimension 2 of input 0");if(n.dims[0]!==i.dims[1])throw new Error('Input "bias" dimension 0 should have same length as dimension 1 of input "weights"');let c=n.dims[0]/3,m=c,y=m;if(t.qkvHiddenSizes.length>0){if(t.qkvHiddenSizes.length!==3)throw new Error("qkv_hidden_sizes attribute should have 3 elements");for(let I of t.qkvHiddenSizes)if(I%t.numHeads!==0)throw new Error("qkv_hidden_sizes should be divisible by num_heads");c=t.qkvHiddenSizes[0],m=t.qkvHiddenSizes[1],y=t.qkvHiddenSizes[2]}let _=d;if(c!==m)throw new Error("qkv_hidden_sizes first element should be same as the second");if(n.dims[0]!==c+m+y)throw new Error('Input "bias" dimension 0 should have same length as sum of Q/K/V hidden sizes');let w=0;if(s){if(m!==y)throw new Error('Input "past" expect k_hidden_size == v_hidden_size');if(s.dims.length!==5)throw new Error('Input "past" must have 5 dimensions');if(s.dims[0]!==2)throw new Error('Input "past" first dimension must be 2');if(s.dims[1]!==l)throw new Error('Input "past" second dimension must be batch_size');if(s.dims[2]!==t.numHeads)throw new Error('Input "past" third dimension must be num_heads');if(s.dims[4]!==m/t.numHeads)throw new Error('Input "past" fifth dimension must be k_hidden_size / num_heads');t.pastPresentShareBuffer||(w=s.dims[3])}let T=_+w,$=-1,b=0;if(a)throw new Error("Mask not supported");if(s)throw new Error("past is not supported");if(u){if(u.dims.length!==4)throw new Error('Input "attention_bias" must have 4 dimensions');if(u.dims[0]!==l||u.dims[1]!==t.numHeads||u.dims[2]!==d||u.dims[3]!==T)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:l,sequenceLength:d,pastSequenceLength:w,kvSequenceLength:_,totalSequenceLength:T,maxSequenceLength:$,inputHiddenSize:h,hiddenSize:c,vHiddenSize:y,headSize:Math.floor(c/t.numHeads),vHeadSize:Math.floor(y/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:b,scale:t.scale,broadcastResPosBias:!1,passPastInKv:!1,qkvFormat:1}},Br=(e,t,r)=>t&&e?`
      let total_sequence_length_input = u32(${t.getByOffset("0")});
      let present_sequence_length = max(total_sequence_length_input, uniforms.past_sequence_length);
      let is_subsequent_prompt: bool = sequence_length > 1 && sequence_length != total_sequence_length_input;
      let is_first_prompt: bool = is_subsequent_prompt == false && sequence_length == total_sequence_length_input;
      total_sequence_length = u32(${e==null?void 0:e.getByOffset("batchIdx")}) + 1;
      var past_sequence_length: u32 = 0;
      if (is_first_prompt == false) {
        past_sequence_length = total_sequence_length - sequence_length;
      }
       `:`
    ${r?"let past_sequence_length = uniforms.past_sequence_length":""};
    let present_sequence_length = total_sequence_length;
    `,Ao=(e,t,r,i,n,a,s,u)=>{let l=ve(s?1:a),d=64,h=a/l;h<d&&(d=32);let c=Math.ceil(a/l/d),m=[{type:12,data:t},{type:12,data:r},{type:12,data:i},{type:12,data:n},{type:12,data:h},{type:12,data:c}],y=ke(e.dataType,l),_=ze(1,l),w=["type"];s&&w.push("type"),u&&w.push("type");let T=$=>{let b=K("x",e.dataType,e.dims,l),I=[b],k=s?R("seq_lens",s.dataType,s.dims):void 0;k&&I.push(k);let E=u?R("total_sequence_length_input",u.dataType,u.dims):void 0;E&&I.push(E);let C=ze(e.dataType),A=[{name:"batch_size",type:"u32"},{name:"num_heads",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"sequence_length",type:"u32"},{name:"total_sequence_length",type:"u32"},{name:"elements_per_thread",type:"u32"}];return`
  var<workgroup> thread_max: array<f32, ${d}>;
  var<workgroup> thread_sum: array<f32, ${d}>;
  ${$.registerUniforms(A).declareVariables(...I)}
  ${$.mainStart([d,1,1])}
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let sequence_length = uniforms.sequence_length;
    var total_sequence_length = uniforms.total_sequence_length;
    ${Br(k,E,!1)}
    let local_offset = local_idx * uniforms.elements_per_thread;
    let offset = (global_idx / ${d}) * uniforms.total_sequence_length + local_offset;
    let seq_causal_length = ${s?"u32(past_sequence_length + workgroup_id.y + 1)":"total_sequence_length"};
    var thread_max_vector = ${_}(-3.4028234663852886e+38f);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      thread_max_vector = max(${_}(x[offset + i]), thread_max_vector);
    }
    thread_max[local_idx] = ${(()=>{switch(l){case 1:return"thread_max_vector";case 2:return"max(thread_max_vector.x, thread_max_vector.y)";case 4:return"max(max(thread_max_vector.x, thread_max_vector.y), max(thread_max_vector.z, thread_max_vector.w))";default:throw new Error(`Unsupported components: ${l}`)}})()};
    workgroupBarrier();

    var max_value =  f32(-3.4028234663852886e+38f);
    for (var i = 0u; i < ${d}; i++) {
      max_value = max(thread_max[i], max_value);
    }

    var sum_vector = ${_}(0);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      sum_vector += exp(${_}(x[offset + i]) - max_value);
    }
    thread_sum[local_idx] = ${(()=>{switch(l){case 1:return"sum_vector";case 2:return"sum_vector.x + sum_vector.y";case 4:return"sum_vector.x + sum_vector.y + sum_vector.z + sum_vector.w";default:throw new Error(`Unsupported components: ${l}`)}})()};
    workgroupBarrier();

    var sum: f32 = 0;
    for (var i = 0u; i < ${d}; i++) {
      sum += thread_sum[i];
    }

    if (sum == 0) {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        x[offset + i] = ${b.type.value}(${C}(1.0) / ${C}(seq_causal_length));
      }
    } else {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        var f32input = ${_}(x[offset + i]);
        x[offset + i] = ${b.type.value}(exp(f32input - max_value) / sum);
      }
    }
      ${s?`
        for (var total_seq_id: u32 = seq_causal_length; total_seq_id + local_offset < uniforms.total_sequence_length; total_seq_id++) {
          x[offset + total_seq_id] = ${b.type.value}(${C}(0));
        }`:""};
  }`};return{name:"AttentionProbsSoftmax",shaderCache:{hint:`${d};${y};${l}`,inputDependencies:w},getShaderSource:T,getRunData:()=>({outputs:[],dispatchGroup:{x:1,y:n,z:t*r},programUniforms:m})}},Oo=(e,t,r,i,n,a,s,u,l)=>{let d=s+a.kvSequenceLength,h=[a.batchSize,a.numHeads,a.sequenceLength,d],c=e>1&&i,m=a.kvNumHeads?a.kvNumHeads:a.numHeads,y=c?[a.batchSize,m,d,a.headSize]:void 0,_=a.nReps?a.nReps:1,w=a.scale===0?1/Math.sqrt(a.headSize):a.scale,T=ve(a.headSize),$=a.headSize/T,b=12,I={x:Math.ceil(d/b),y:Math.ceil(a.sequenceLength/b),z:a.batchSize*a.numHeads},k=[{type:12,data:a.sequenceLength},{type:12,data:$},{type:12,data:d},{type:12,data:a.numHeads},{type:12,data:a.headSize},{type:1,data:w},{type:12,data:s},{type:12,data:a.kvSequenceLength},{type:12,data:_}],E=c&&i&&O.size(i.dims)>0,C=["type","type"];E&&C.push("type"),n&&C.push("type"),u&&C.push("type"),l&&C.push("type");let A=[{dims:h,dataType:t.dataType,gpuDataType:0}];c&&A.push({dims:y,dataType:t.dataType,gpuDataType:0});let x=N=>{let D=R("q",t.dataType,t.dims,T),H=R("key",r.dataType,r.dims,T),G=[D,H];if(E){let L=R("past_key",i.dataType,i.dims,T);G.push(L)}n&&G.push(R("attention_bias",n.dataType,n.dims));let Q=u?R("seq_lens",u.dataType,u.dims):void 0;Q&&G.push(Q);let M=l?R("total_sequence_length_input",l.dataType,l.dims):void 0;M&&G.push(M);let j=K("output",t.dataType,h),F=[j];c&&F.push(K("present_key",t.dataType,y,T));let X=ze(1,T),le=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"alpha",type:"f32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${b}u;

  var<workgroup> tileQ: array<${D.type.storage}, ${b*b}>;
  var<workgroup> tileK: array<${D.type.storage}, ${b*b}>;
  ${N.registerUniforms(le).declareVariables(...G,...F)}
  ${N.mainStart([b,b,1])}
    // x holds the N and y holds the M
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let kvHeadIdx = ${_===1?"headIdx":"headIdx / uniforms.n_reps"};
    let kv_num_heads = ${_===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let m = workgroup_id.y * TILE_SIZE;
    let n = workgroup_id.x * TILE_SIZE;
    let sequence_length = uniforms.M;
    var total_sequence_length = uniforms.N;
    ${Br(Q,M,!0)}
    let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx;
    let qOffset = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
    ${E&&c?"let pastKeyOffset = absKvHeadIdx * uniforms.past_sequence_length * uniforms.K;":""};
    let kOffset = absKvHeadIdx * uniforms.kv_sequence_length * uniforms.K;
    ${c?"let presentKeyOffset = absKvHeadIdx * uniforms.N * uniforms.K;":""}
    var value = ${X}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (global_id.y < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = q[qOffset + local_id.y * uniforms.K + w + local_id.x];
      }
      if (n + local_id.y < uniforms.N && w + local_id.x < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
      ${E&&c?`
              if (n + local_id.y < past_sequence_length) {
                tileK[idx] = past_key[pastKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
              } else if (n + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
                tileK[idx] = key[kOffset + (n + local_id.y - past_sequence_length) * uniforms.K + w + local_id.x];
              }`:`
          if (n + local_id.y < uniforms.kv_sequence_length) {
            tileK[idx] = key[kOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
          }`}
      ${c?`if (n + local_id.y < present_sequence_length) {
        present_key[presentKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x] = tileK[idx];
      }`:""}
      }
      workgroupBarrier();

      for (var k: u32 = 0u; k < TILE_SIZE && w+k < uniforms.K; k++) {
          value += ${X}(tileQ[TILE_SIZE * local_id.y + k] * tileK[TILE_SIZE * local_id.x + k]);
      }

      workgroupBarrier();
    }

    if (global_id.y < uniforms.M && global_id.x < total_sequence_length) {
      let headOffset = workgroup_id.z * uniforms.M * uniforms.N;
      let outputIdx = headOffset + global_id.y * uniforms.N + global_id.x;
      var sum: f32 = ${(()=>{switch(T){case 1:return"value";case 2:return"value.x + value.y";case 4:return"value.x + value.y + value.z + value.w";default:throw new Error(`Unsupported components: ${T}`)}})()};
        output[outputIdx] = ${j.type.value} (sum * uniforms.alpha) + ${n?"attention_bias[outputIdx]":"0.0"};
    }
  }`};return{name:"AttentionProbs",shaderCache:{hint:`${T};${n!==void 0};${i!==void 0};${e}`,inputDependencies:C},getRunData:()=>({outputs:A,dispatchGroup:I,programUniforms:k}),getShaderSource:x}},Mo=(e,t,r,i,n,a,s=void 0,u=void 0)=>{let l=a+n.kvSequenceLength,d=n.nReps?n.nReps:1,h=n.vHiddenSize*d,c=e>1&&i,m=n.kvNumHeads?n.kvNumHeads:n.numHeads,y=c?[n.batchSize,m,l,n.headSize]:void 0,_=[n.batchSize,n.sequenceLength,h],w=12,T={x:Math.ceil(n.vHeadSize/w),y:Math.ceil(n.sequenceLength/w),z:n.batchSize*n.numHeads},$=[{type:12,data:n.sequenceLength},{type:12,data:l},{type:12,data:n.vHeadSize},{type:12,data:n.numHeads},{type:12,data:n.headSize},{type:12,data:h},{type:12,data:a},{type:12,data:n.kvSequenceLength},{type:12,data:d}],b=c&&i&&O.size(i.dims)>0,I=["type","type"];b&&I.push("type"),s&&I.push("type"),u&&I.push("type");let k=[{dims:_,dataType:t.dataType,gpuDataType:0}];c&&k.push({dims:y,dataType:t.dataType,gpuDataType:0});let E=C=>{let A=R("probs",t.dataType,t.dims),x=R("v",r.dataType,r.dims),N=[A,x];b&&N.push(R("past_value",i.dataType,i.dims));let D=s?R("seq_lens",s.dataType,s.dims):void 0;s&&N.push(D);let H=u?R("total_sequence_length_input",u.dataType,u.dims):void 0;u&&N.push(H);let G=[K("output",t.dataType,_)];c&&G.push(K("present_value",t.dataType,y));let Q=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"v_hidden_size",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${w}u;
  var<workgroup> tileQ: array<${A.type.value}, ${w*w}>;
  var<workgroup> tileV: array<${A.type.value}, ${w*w}>;
  ${C.registerUniforms(Q).declareVariables(...N,...G)}
  ${C.mainStart([w,w,1])}
   let headIdx = workgroup_id.z % uniforms.num_heads;
   let batchIdx = workgroup_id.z / uniforms.num_heads;
   let kvHeadIdx = ${d===1?"headIdx":"headIdx / uniforms.n_reps"};
   let kv_num_heads = ${d===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
   let m = global_id.y;
   let n = global_id.x;
   let sequence_length = uniforms.M;
   var total_sequence_length = uniforms.K;
   ${Br(D,H,!0)}
   let offsetA = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
   let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx; // kvHeadIdx is relative to the batch
   ${b&&c?"let pastValueOffset = absKvHeadIdx * uniforms.N * uniforms.past_sequence_length + n;":""};
   let vOffset = absKvHeadIdx * uniforms.N * uniforms.kv_sequence_length + n;
   ${c?"let presentValueOffset = absKvHeadIdx * uniforms.N * uniforms.K + n;":""}
   var value = ${A.type.storage}(0);
   for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = probs[offsetA + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
        ${b&&c?`
        if (w + local_id.y < past_sequence_length) {
          tileV[idx] = past_value[pastValueOffset + (w + local_id.y) * uniforms.N];
        } else if (w + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
          tileV[idx] = v[vOffset + (w + local_id.y - past_sequence_length) * uniforms.N];
        }
      `:`
            if (w + local_id.y < uniforms.kv_sequence_length) {
              tileV[idx] = v[vOffset + (w + local_id.y) * uniforms.N];
            }`}
        ${c?`
            if (w + local_id.y < present_sequence_length) {
          present_value[presentValueOffset + (w + local_id.y) * uniforms.N] = tileV[idx];
        }`:""}
      }
     workgroupBarrier();
     for (var k: u32 = 0u; k < TILE_SIZE && w+k < total_sequence_length; k++) {
       value += tileQ[TILE_SIZE * local_id.y + k] * tileV[TILE_SIZE * k + local_id.x];
     }
     workgroupBarrier();
   }

   // we need to transpose output from BNSH_v to BSND_v
   if (m < uniforms.M && n < uniforms.N) {
     let outputIdx = batchIdx * uniforms.M * uniforms.v_hidden_size + m * uniforms.v_hidden_size
       + headIdx * uniforms.N + n;
     output[outputIdx] = value;
   }
  }`};return{name:"AttentionScore",shaderCache:{hint:`${i!==void 0};${e}`,inputDependencies:I},getRunData:()=>({outputs:k,dispatchGroup:T,programUniforms:$}),getShaderSource:E}},ir=(e,t,r,i,n,a,s,u,l,d,h=void 0,c=void 0)=>{let m=Math.min(e.outputCount,1+(s?1:0)+(u?1:0)),y=m>1?d.pastSequenceLength:0,_=y+d.kvSequenceLength,w=l&&O.size(l.dims)>0?l:void 0,T=[t,r];m>1&&s&&O.size(s.dims)>0&&T.push(s),w&&T.push(w),h&&T.push(h),c&&T.push(c);let $=e.compute(Oo(m,t,r,s,w,d,y,h,c),{inputs:T,outputs:m>1?[-1,1]:[-1]})[0];e.compute(Ao($,d.batchSize,d.numHeads,y,d.sequenceLength,_,h,c),{inputs:h&&c?[$,h,c]:[$],outputs:[]});let b=[$,i];m>1&&u&&O.size(u.dims)>0&&b.push(u),h&&b.push(h),c&&b.push(c),e.compute(Mo(m,$,i,u,d,y,h,c),{inputs:b,outputs:m>1?[0,2]:[0]})},Bo=(e,t)=>{let r=[t.batchSize,t.numHeads,t.sequenceLength,t.headSize],i=t.sequenceLength,n=t.inputHiddenSize,a=t.headSize,s=12,u={x:Math.ceil(t.headSize/s),y:Math.ceil(t.sequenceLength/s),z:t.batchSize*t.numHeads},l=[e.inputs[0],e.inputs[1],e.inputs[2]],d=[{type:12,data:i},{type:12,data:n},{type:12,data:a},{type:12,data:t.numHeads},{type:12,data:t.headSize},{type:12,data:t.hiddenSize},{type:12,data:t.hiddenSize+t.hiddenSize+t.vHiddenSize}],h=c=>{let m=K("output_q",l[0].dataType,r),y=K("output_k",l[0].dataType,r),_=K("output_v",l[0].dataType,r),w=R("input",l[0].dataType,l[0].dims),T=R("weight",l[1].dataType,l[1].dims),$=R("bias",l[2].dataType,l[2].dims),b=w.type.storage,I=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"hidden_size",type:"u32"},{name:"ldb",type:"u32"}];return`
  const TILE_SIZE = ${s}u;
  var<workgroup> tileInput: array<${b}, ${s*s}>;
  var<workgroup> tileWeightQ: array<${b}, ${s*s}>;
  var<workgroup> tileWeightK: array<${b}, ${s*s}>;
  var<workgroup> tileWeightV: array<${b}, ${s*s}>;
  ${c.registerUniforms(I).declareVariables(w,T,$,m,y,_)}
  ${c.mainStart([s,s,1])}
    let batchIndex = workgroup_id.z / uniforms.num_heads;
    let headNumber = workgroup_id.z % uniforms.num_heads;
    let m = global_id.y;
    let n = global_id.x;

    let inputOffset = batchIndex * (uniforms.M * uniforms.K) + m * uniforms.K;
    let biasOffsetQ = headNumber * uniforms.head_size;
    let biasOffsetK = uniforms.hidden_size + biasOffsetQ;
    let biasOffsetV = uniforms.hidden_size + biasOffsetK;

    var valueQ = ${b}(0);
    var valueK = ${b}(0);
    var valueV = ${b}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileInput[TILE_SIZE * local_id.y + local_id.x] = input[inputOffset + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        let offset = n + (w + local_id.y) * uniforms.ldb;
        tileWeightQ[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetQ + offset];
        tileWeightK[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetK + offset];
        tileWeightV[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetV + offset];
      }
      workgroupBarrier();
      for (var k: u32 = 0u; k<TILE_SIZE && w+k < uniforms.K; k++) {
        let inputTileOffset = TILE_SIZE * local_id.y + k;
        let weightTileOffset = TILE_SIZE * k + local_id.x;
        valueQ += tileInput[inputTileOffset] * tileWeightQ[weightTileOffset];
        valueK += tileInput[inputTileOffset] * tileWeightK[weightTileOffset];
        valueV += tileInput[inputTileOffset] * tileWeightV[weightTileOffset];
      }

      workgroupBarrier();
    }

    let headOffset = (m * uniforms.N + n) % uniforms.head_size;
    valueQ += bias[headOffset + biasOffsetQ];
    valueK += bias[headOffset + biasOffsetK];
    valueV += bias[headOffset + biasOffsetV];

    let offset = workgroup_id.z * uniforms.M * uniforms.N;
    if (m < uniforms.M && n < uniforms.N) {
      let outputIdx = offset + m * uniforms.N + n;
      output_q[outputIdx] = valueQ;
      output_k[outputIdx] = valueK;
      output_v[outputIdx] = valueV;
    }
  }`};return e.compute({name:"AttentionPrepare",shaderCache:{inputDependencies:["type","type","type"]},getRunData:()=>({outputs:[{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0}],dispatchGroup:u,programUniforms:d}),getShaderSource:h},{inputs:l,outputs:[-1,-1,-1]})},Ro=(e,t)=>{let r=Co(e.inputs,t),[i,n,a]=Bo(e,r);return ir(e,i,n,a,e.inputs[4],void 0,void 0,void 0,e.inputs[5],r)}}),No,Do,Po,Uo,vm=q(()=>{Pe(),te(),re(),xe(),ne(),No=(e,t)=>{if(!e||e.length!==5)throw new Error("BatchNormalization requires 5 inputs");let r=(i,n,a)=>{let s=n.length;if(s!==i.length)throw new Error(`${a}: num dimensions != ${s}`);n.forEach((u,l)=>{if(u!==i[l])throw new Error(`${a}: dim[${l}] do not match`)})};if(e[0].dims.length>1){let i=t.format==="NHWC"?t.spatial?e[0].dims.slice(-1):e[0].dims.slice(-1).concat(e[0].dims.slice(1,e[0].dims.length-1)):e[0].dims.slice(1,t.spatial?2:void 0);r(e[1].dims,i,"Invalid input scale"),r(e[2].dims,i,"Invalid input B"),r(e[3].dims,i,"Invalid input mean"),r(e[4].dims,i,"Invalid input var")}else r(e[1].dims,[1],"Invalid input scale"),r(e[2].dims,[1],"Invalid input B"),r(e[3].dims,[1],"Invalid input mean"),r(e[4].dims,[1],"Invalid input var")},Do=(e,t)=>{let{epsilon:r,spatial:i,format:n}=t,a=e[0].dims,s=i?ve(a[a.length-1]):1,u=n==="NHWC"&&a.length>1?s:1,l=O.size(a)/s,d=i,h=d?a.length:a,c=R("x",e[0].dataType,e[0].dims,s),m=R("scale",e[1].dataType,e[1].dims,u),y=R("bias",e[2].dataType,e[2].dims,u),_=R("inputMean",e[3].dataType,e[3].dims,u),w=R("inputVar",e[4].dataType,e[4].dims,u),T=K("y",e[0].dataType,h,s),$=()=>{let I="";if(i)I=`let cOffset = ${a.length===1?"0u":n==="NHWC"?`outputIndices[${a.length-1}] / ${s}`:"outputIndices[1]"};`;else if(n==="NCHW")I=`
            ${T.indicesSet("outputIndices","0","0")}
            let cOffset = ${T.indicesToOffset("outputIndices")};`;else{I=`var cIndices = ${m.type.indices}(0);
                       cIndices[0] = outputIndices[${a.length-1}];`;for(let k=1;k<m.rank;k++)I+=`cIndices[${k}] = outputIndices[${k}];`;I+=`let cOffset = ${m.indicesToOffset("cIndices")};`}return I},b=I=>`
  const epsilon = ${r};
  ${I.registerUniform("outputSize","u32").declareVariables(c,m,y,_,w,T)}
  ${I.mainStart()}
  ${I.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
    var outputIndices = ${T.offsetToIndices(`global_idx * ${s}`)};
    ${$()}
    let scale = ${m.getByOffset("cOffset")};
    let bias = ${y.getByOffset("cOffset")};
    let inputMean = ${_.getByOffset("cOffset")};
    let inputVar = ${w.getByOffset("cOffset")};
    let x = ${c.getByOffset("global_idx")};
    let value = (x - inputMean) * inverseSqrt(inputVar + epsilon) * scale + bias;
    ${T.setByOffset("global_idx","value")}
  }`;return{name:"BatchNormalization",shaderCache:{hint:`${t.epsilon}_${t.format}_${i}_${s}`,inputDependencies:d?["rank","type","type","type","type"]:void 0},getShaderSource:b,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:d?[{type:12,data:l},...Y(a)]:[{type:12,data:l}]})}},Po=e=>he(e),Uo=(e,t)=>{let{inputs:r,outputCount:i}=e,n=Po({...t,outputCount:i});if(me.webgpu.validateInputContent&&No(r,n),t.trainingMode)throw new Error("BatchNormalization trainingMode is not supported yet.");e.compute(Do(r,n))}}),qo,Lo,Wo,xm=q(()=>{re(),ne(),qo=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![320,640,1280].includes(e[0].dims[2]))throw new Error("number of channels should be 320, 640 or 1280");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},Lo=e=>{let t=e[0].dims,r=e[0].dims[2],i=O.size(t)/4,n=e[0].dataType,a=R("input",n,t,4),s=R("bias",n,[r],4),u=R("residual",n,t,4),l=K("output",n,t,4);return{name:"BiasAdd",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(i/64)}}),getShaderSource:d=>`
  const channels = ${r}u / 4;
  ${d.declareVariables(a,s,u,l)}

  ${d.mainStart()}
    ${d.guardAgainstOutOfBoundsWorkgroupSizes(i)}
    let value = ${a.getByOffset("global_idx")}
      + ${s.getByOffset("global_idx % channels")} + ${u.getByOffset("global_idx")};
    ${l.setByOffset("global_idx","value")}
  }`}},Wo=e=>{qo(e.inputs),e.compute(Lo(e.inputs))}}),Vo,ce,Go,Ho,Fo,jo,Ko,Qo,Zo,Yo,Xo,Jo,eu,tu,ru,iu,nr,nu,Rr,au,su,ou,uu,lu,du,pu,cu,hu,fu,mu,gu,yu,_u,wu,bu,Yi,$u,Xi,Ji,vu,xu,Tu,Su,ku,Iu,en=q(()=>{te(),re(),xe(),ne(),Vo=(e,t,r,i,n,a,s)=>{let u=Math.ceil(t/4),l="";typeof n=="string"?l=`${n}(a)`:l=n("a");let d=R("inputData",r,[u],4),h=K("outputData",i,[u],4),c=[{name:"vec_size",type:"u32"}];return s&&c.push(...s),`
      ${e.registerUniforms(c).declareVariables(d,h)}

  ${a??""}

  ${e.mainStart()}
    ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}

    let a = ${d.getByOffset("global_idx")};
    ${h.setByOffset("global_idx",l)}
  }`},ce=(e,t,r,i,n,a=e.dataType,s,u)=>{let l=[{type:12,data:Math.ceil(O.size(e.dims)/4)}];return s&&l.push(...s),{name:t,shaderCache:{hint:n,inputDependencies:["type"]},getShaderSource:d=>Vo(d,O.size(e.dims),e.dataType,a,r,i,u),getRunData:d=>({outputs:[{dims:e.dims,dataType:a}],dispatchGroup:{x:Math.ceil(O.size(d[0].dims)/64/4)},programUniforms:l})}},Go=e=>{e.compute(ce(e.inputs[0],"Abs","abs"))},Ho=e=>{e.compute(ce(e.inputs[0],"Acos","acos"))},Fo=e=>{e.compute(ce(e.inputs[0],"Acosh","acosh"))},jo=e=>{e.compute(ce(e.inputs[0],"Asin","asin"))},Ko=e=>{e.compute(ce(e.inputs[0],"Asinh","asinh"))},Qo=e=>{e.compute(ce(e.inputs[0],"Atan","atan"))},Zo=e=>{e.compute(ce(e.inputs[0],"Atanh","atanh"))},Yo=e=>he(e),Xo=(e,t)=>{let r;switch(t.to){case 10:r="vec4<f16>";break;case 1:r="vec4<f32>";break;case 12:r="vec4<u32>";break;case 6:r="vec4<i32>";break;case 9:r="vec4<bool>";break;default:throw new RangeError(`not supported type (specified in attribute 'to' from 'Cast' operator): ${t.to}`)}e.compute(ce(e.inputs[0],"Cast",r,void 0,t.cacheKey,t.to))},Jo=e=>{let t,r,i=e.length>=2&&e[1].data!==0,n=e.length>=3&&e[2].data!==0;switch(e[0].dataType){case 1:t=i?e[1].getFloat32Array()[0]:-34028234663852886e22,r=n?e[2].getFloat32Array()[0]:34028234663852886e22;break;case 10:t=i?e[1].getUint16Array()[0]:64511,r=n?e[2].getUint16Array()[0]:31743;break;default:throw new Error("Unsupport data type")}return he({min:t,max:r})},eu=(e,t)=>{let r=t||Jo(e.inputs),i=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"Clip",n=>`clamp(${n}, vec4<${i}>(uniforms.min), vec4<${i}>(uniforms.max))`,void 0,r.cacheKey,void 0,[{type:e.inputs[0].dataType,data:r.min},{type:e.inputs[0].dataType,data:r.max}],[{name:"min",type:i},{name:"max",type:i}]),{inputs:[0]})},tu=e=>{e.compute(ce(e.inputs[0],"Ceil","ceil"))},ru=e=>{e.compute(ce(e.inputs[0],"Cos","cos"))},iu=e=>{e.compute(ce(e.inputs[0],"Cosh","cosh"))},nr=e=>he(e),nu=(e,t)=>{let r=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"Elu",i=>`elu_vf32(${i})`,`
  const elu_alpha_ = ${r}(${t.alpha});

  fn elu_f32(a: ${r}) -> ${r} {
  return select((exp(a) - 1.0) * elu_alpha_, a, a >= 0.0);
  }

  fn elu_vf32(v: vec4<${r}>) -> vec4<${r}> {
  return vec4(elu_f32(v.x), elu_f32(v.y), elu_f32(v.z), elu_f32(v.w));
  }`,t.cacheKey))},Rr=(e="f32")=>`
const r0: ${e} = 0.3275911;
const r1: ${e} = 0.254829592;
const r2: ${e} = -0.284496736;
const r3: ${e} = 1.421413741;
const r4: ${e} = -1.453152027;
const r5: ${e} = 1.061405429;

fn erf_vf32(v: vec4<${e}>) -> vec4<${e}> {
  let absv = abs(v);
  let x = 1.0 / (1.0 + r0 * absv);
  return sign(v) * (1.0 - ((((r5 * x + r4) * x + r3) * x + r2) * x + r1) * x * exp(-absv * absv));
}`,au=e=>{let t=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"Erf",r=>`erf_vf32(${r})`,Rr(t)))},su=e=>{e.compute(ce(e.inputs[0],"Exp","exp"))},ou=e=>{e.compute(ce(e.inputs[0],"Floor","floor"))},uu=e=>{let t=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"Gelu",r=>`0.5 * ${r} * (1.0 + erf_vf32(${r} * 0.7071067811865475))`,Rr(t)))},lu=(e,t)=>{let r=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"LeakyRelu",i=>`select(leaky_relu_alpha_ * ${i}, ${i}, ${i} >= vec4<${r}>(0.0))`,`const leaky_relu_alpha_ = ${r}(${t.alpha});`,t.cacheKey))},du=e=>{e.compute(ce(e.inputs[0],"Not",t=>`!${t}`))},pu=e=>{e.compute(ce(e.inputs[0],"Neg",t=>`-${t}`))},cu=e=>{e.compute(ce(e.inputs[0],"Reciprocal",t=>`1.0/${t}`))},hu=e=>{let t=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"Relu",r=>`select(vec4<${t}>(0.0), ${r}, ${r} > vec4<${t}>(0.0))`))},fu=e=>{e.compute(ce(e.inputs[0],"Sigmoid",t=>`(1.0 / (1.0 + exp(-${t})))`))},mu=e=>he(e),gu=(e,t)=>{let r=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"HardSigmoid",i=>`max(vec4<${r}>(0.0), min(vec4<${r}>(1.0), ${t.alpha} * ${i} + vec4<${r}>(${t.beta})))`,void 0,t.cacheKey))},yu=e=>{e.compute(ce(e.inputs[0],"Sin","sin"))},_u=e=>{e.compute(ce(e.inputs[0],"Sinh","sinh"))},wu=e=>{e.compute(ce(e.inputs[0],"Sqrt","sqrt"))},bu=e=>{e.compute(ce(e.inputs[0],"Tan","tan"))},Yi=e=>`sign(${e}) * (1 - exp(-2 * abs(${e}))) / (1 + exp(-2 * abs(${e})))`,$u=e=>{e.compute(ce(e.inputs[0],"Tanh",Yi))},Xi=(e="f32")=>`
const fast_gelu_a: ${e} = 0.5;
const fast_gelu_b: ${e} = 0.7978845608028654;
const fast_gelu_c: ${e} = 0.035677408136300125;

fn tanh_v(v: vec4<${e}>) -> vec4<${e}> {
  return ${Yi("v")};
}
`,Ji=e=>`(fast_gelu_a + fast_gelu_a * tanh_v(${e} * (fast_gelu_c * ${e} * ${e} + fast_gelu_b))) * ${e}`,vu=e=>{let t=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"FastGelu",Ji,Xi(t),void 0,e.inputs[0].dataType))},xu=(e,t)=>{let r=ze(e.inputs[0].dataType);return e.compute(ce(e.inputs[0],"ThresholdedRelu",i=>`select(vec4<${r}>(0.0), ${i}, ${i} > thresholded_relu_alpha_)`,`const thresholded_relu_alpha_ = vec4<${r}>(${t.alpha});`,t.cacheKey)),0},Tu=e=>{e.compute(ce(e.inputs[0],"Log","log"))},Su=(e,t)=>`
const alpha = vec4<${e}>(${t});
const one = ${e}(1.0);
const zero = ${e}(0.0);

fn quick_gelu_impl(x: vec4<${e}>) -> vec4<${e}> {
  let v = x *alpha;
  var x1 : vec4<${e}>;
  for (var i = 0; i < 4; i = i + 1) {
    if (v[i] >= zero) {
      x1[i] = one / (one + exp(-v[i]));
    } else {
      x1[i] = one - one / (one + exp(v[i]));
    }
  }
  return x * x1;
}
`,ku=e=>`quick_gelu_impl(${e})`,Iu=(e,t)=>{let r=ze(e.inputs[0].dataType);e.compute(ce(e.inputs[0],"QuickGelu",ku,Su(r,t.alpha),t.cacheKey,e.inputs[0].dataType))}}),Eu,zu,Cu,Tm=q(()=>{re(),ne(),en(),Eu=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![2560,5120,10240].includes(e[0].dims[2]))throw new Error("hidden state should be 2560, 5120 or 10240");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},zu=e=>{let t=e[0].dims.slice();t[2]=t[2]/2;let r=R("input",e[0].dataType,e[0].dims,4),i=R("bias",e[0].dataType,[e[0].dims[2]],4),n=K("output",e[0].dataType,t,4),a=O.size(t)/4,s=ke(e[0].dataType);return{name:"BiasSplitGelu",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(a/64)}}),getShaderSource:u=>`
  const M_SQRT2 = sqrt(2.0);
  const halfChannels = ${e[0].dims[2]/4/2}u;

  ${u.declareVariables(r,i,n)}

  ${Rr(s)}

  ${u.mainStart()}
    ${u.guardAgainstOutOfBoundsWorkgroupSizes(a)}
    let biasIdx = global_idx % halfChannels;
    let batchIndex = global_idx / halfChannels;
    let inputOffset = biasIdx + batchIndex * halfChannels * 2;
    let valueLeft = input[inputOffset] + bias[biasIdx];
    let valueRight = input[inputOffset + halfChannels] + bias[biasIdx + halfChannels];
    let geluRight = valueRight * 0.5 * (erf_vf32(valueRight / M_SQRT2) + 1);

    ${n.setByOffset("global_idx","valueLeft * geluRight")}
  }`}},Cu=e=>{Eu(e.inputs),e.compute(zu(e.inputs))}}),Au,Ou,Fe,Mu,Bu,Ru,Nu,Du,Pu,Uu,qu,Lu,Wu,Sm=q(()=>{te(),re(),ne(),Au=(e,t,r,i,n,a,s,u,l,d,h,c)=>{let m,y;typeof u=="string"?m=y=(b,I)=>`${u}((${b}),(${I}))`:typeof u=="function"?m=y=u:(m=u.scalar,y=u.vector);let _=K("outputData",h,i.length,4),w=R("aData",l,t.length,4),T=R("bData",d,r.length,4),$;if(n)if(a){let b=O.size(t)===1,I=O.size(r)===1,k=t.length>0&&t[t.length-1]%4===0,E=r.length>0&&r[r.length-1]%4===0;b||I?$=_.setByOffset("global_idx",y(b?`${w.type.value}(${w.getByOffset("0")}.x)`:w.getByOffset("global_idx"),I?`${T.type.value}(${T.getByOffset("0")}.x)`:T.getByOffset("global_idx"))):$=`
            let outputIndices = ${_.offsetToIndices("global_idx * 4u")};
            let offsetA = ${w.broadcastedIndicesToOffset("outputIndices",_)};
            let offsetB = ${T.broadcastedIndicesToOffset("outputIndices",_)};
            ${_.setByOffset("global_idx",y(s||k?w.getByOffset("offsetA / 4u"):`${w.type.value}(${w.getByOffset("offsetA / 4u")}[offsetA % 4u])`,s||E?T.getByOffset("offsetB / 4u"):`${T.type.value}(${T.getByOffset("offsetB / 4u")}[offsetB % 4u])`))}
          `}else $=_.setByOffset("global_idx",y(w.getByOffset("global_idx"),T.getByOffset("global_idx")));else{if(!a)throw new Error("no necessary to use scalar implementation for element-wise binary op implementation.");let b=(I,k,E="")=>{let C=`aData[indexA${k}][componentA${k}]`,A=`bData[indexB${k}][componentB${k}]`;return`
            let outputIndices${k} = ${_.offsetToIndices(`global_idx * 4u + ${k}u`)};
            let offsetA${k} = ${w.broadcastedIndicesToOffset(`outputIndices${k}`,_)};
            let offsetB${k} = ${T.broadcastedIndicesToOffset(`outputIndices${k}`,_)};
            let indexA${k} = offsetA${k} / 4u;
            let indexB${k} = offsetB${k} / 4u;
            let componentA${k} = offsetA${k} % 4u;
            let componentB${k} = offsetB${k} % 4u;
            ${I}[${k}] = ${E}(${m(C,A)});
          `};h===9?$=`
            var data = vec4<u32>(0);
            ${b("data",0,"u32")}
            ${b("data",1,"u32")}
            ${b("data",2,"u32")}
            ${b("data",3,"u32")}
            outputData[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:$=`
            ${b("outputData[global_idx]",0)}
            ${b("outputData[global_idx]",1)}
            ${b("outputData[global_idx]",2)}
            ${b("outputData[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(w,T,_)}

        ${c??""}

        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${$}
      }`},Ou=(e,t,r,i,n,a,s=r.dataType)=>{let u=r.dims.map(Number),l=i.dims.map(Number),d=!O.areEqual(u,l),h=u,c=O.size(u),m=!1,y=!1,_=[d];if(d){let w=Lt.calcShape(u,l,!1);if(!w)throw new Error("Can't perform binary op on the given tensors");h=w.slice(),c=O.size(h);let T=O.size(u)===1,$=O.size(l)===1,b=u.length>0&&u[u.length-1]%4===0,I=l.length>0&&l[l.length-1]%4===0;_.push(T),_.push($),_.push(b),_.push(I);let k=1;for(let E=1;E<h.length;E++){let C=u[u.length-E],A=l[l.length-E];if(C===A)k*=C;else break}k%4===0?(y=!0,m=!0):(T||$||b||I)&&(m=!0)}else m=!0;return _.push(m),{name:e,shaderCache:{hint:t+_.map(w=>w.toString()).join("_"),inputDependencies:["rank","rank"]},getShaderSource:w=>Au(w,u,l,h,m,d,y,n,r.dataType,i.dataType,s,a),getRunData:()=>({outputs:[{dims:h,dataType:s}],dispatchGroup:{x:Math.ceil(c/64/4)},programUniforms:[{type:12,data:Math.ceil(O.size(h)/4)},...Y(u,l,h)]})}},Fe=(e,t,r,i,n,a)=>{e.compute(Ou(t,n??"",e.inputs[0],e.inputs[1],r,i,a))},Mu=e=>{Fe(e,"Add",(t,r)=>`${t}+${r}`)},Bu=e=>{Fe(e,"Div",(t,r)=>`${t}/${r}`)},Ru=e=>{Fe(e,"Equal",{scalar:(t,r)=>`u32(${t}==${r})`,vector:(t,r)=>`vec4<u32>(${t}==${r})`},void 0,void 0,9)},Nu=e=>{Fe(e,"Mul",(t,r)=>`${t}*${r}`)},Du=e=>{let t=R("input",e.inputs[0].dataType,e.inputs[0].dims).type.value;Fe(e,"Pow",{scalar:(r,i)=>`pow_custom(${r},${i})`,vector:(r,i)=>`pow_vector_custom(${r},${i})`},`
    fn pow_custom(a : ${t}, b : ${t}) -> ${t} {
      if (b == ${t}(0.0)) {
        return ${t}(1.0);
      } else if (a < ${t}(0.0) && f32(b) != floor(f32(b))) {
        return ${t}(pow(f32(a), f32(b))); // NaN
      }
      return select(sign(a), ${t}(1.0), round(f32(abs(b) % ${t}(2.0))) != 1.0) * ${t}(${t==="i32"?"round":""}(pow(f32(abs(a)), f32(b))));
    }
    fn pow_vector_custom(a : vec4<${t}>, b : vec4<${t}>) -> vec4<${t}> {
      // TODO: implement vectorized pow
      return vec4<${t}>(pow_custom(a.x, b.x), pow_custom(a.y, b.y), pow_custom(a.z, b.z), pow_custom(a.w, b.w));
    }
      `)},Pu=e=>{Fe(e,"Sub",(t,r)=>`${t}-${r}`)},Uu=e=>{Fe(e,"Greater",{scalar:(t,r)=>`u32(${t}>${r})`,vector:(t,r)=>`vec4<u32>(${t}>${r})`},void 0,void 0,9)},qu=e=>{Fe(e,"Less",{scalar:(t,r)=>`u32(${t}<${r})`,vector:(t,r)=>`vec4<u32>(${t}<${r})`},void 0,void 0,9)},Lu=e=>{Fe(e,"GreaterOrEqual",{scalar:(t,r)=>`u32(${t}>=${r})`,vector:(t,r)=>`vec4<u32>(${t}>=${r})`},void 0,void 0,9)},Wu=e=>{Fe(e,"LessOrEqual",{scalar:(t,r)=>`u32(${t}<=${r})`,vector:(t,r)=>`vec4<u32>(${t}<=${r})`},void 0,void 0,9)}}),Vu,Gu,Hu,Fu,ju,Ku,km=q(()=>{te(),re(),xe(),ne(),Vu=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");let r=0,i=e[r],n=i.dataType,a=i.dims.length;e.forEach((s,u)=>{if(u!==r){if(s.dataType!==n)throw new Error("input tensors should be one type");if(s.dims.length!==a)throw new Error("input tensors should have the same shape");s.dims.forEach((l,d)=>{if(d!==t&&l!==i.dims[d])throw new Error("non concat dimensions must match")})}})},Gu=(e,t)=>`
  fn calculateInputIndex(index: u32) -> u32 {
    let sizeInConcatAxis = array<u32, ${e}u>(${t});
    for (var i: u32 = 0u; i < ${e}; i += 1u ) {
      if (index < sizeInConcatAxis[i]) {
        return i;
      }
    }
    return ${e}u;
  }`,Hu=(e,t)=>{let r=e.length,i=[];for(let n=0;n<r;++n){let a=t.setByOffset("global_idx",e[n].getByIndices("indices"));r===1?i.push(a):n===0?i.push(`if (inputIndex == ${n}u) { ${a} }`):n===r-1?i.push(`else { ${a} }`):i.push(`else if (inputIndex == ${n}) { ${a} }`)}return i.join(`
`)},Fu=(e,t,r,i)=>{let n=O.size(r),a=new Array(e.length),s=new Array(e.length),u=0,l=[],d=[],h=[{type:12,data:n}];for(let w=0;w<e.length;++w)u+=e[w].dims[t],a[w]=u,d.push(e[w].dims.length),s[w]=R(`input${w}`,i,d[w]),l.push("rank"),h.push({type:12,data:a[w]});for(let w=0;w<e.length;++w)h.push(...Y(e[w].dims));h.push(...Y(r));let c=K("output",i,r.length),m=c.indicesGet("indices",t),y=Array.from(Array(a.length).keys()).map(w=>`uniforms.sizeInConcatAxis${w}`).join(","),_=w=>`

  ${(()=>{w.registerUniform("outputSize","u32");for(let T=0;T<e.length;T++)w.registerUniform(`sizeInConcatAxis${T}`,"u32");return w.declareVariables(...s,c)})()}

  ${Gu(a.length,y)}

  ${w.mainStart()}
    ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

    var indices = ${c.offsetToIndices("global_idx")};

    let inputIndex = calculateInputIndex(${m});
    if (inputIndex != 0u) {
      let sizeInConcatAxis = array<u32, ${a.length}u>(${y});
      ${m} -= sizeInConcatAxis[inputIndex - 1u];
    }

    ${Hu(s,c)}
  }`;return{name:"Concat",shaderCache:{hint:`${t}`,inputDependencies:l},getRunData:()=>({outputs:[{dims:r,dataType:i}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:h}),getShaderSource:_}},ju=(e,t)=>{let r=e.inputs,i=r[0].dims,n=O.normalizeAxis(t.axis,i.length);Vu(r,n);let a=i.slice();a[n]=r.reduce((u,l)=>u+(l.dims.length>n?l.dims[n]:0),0);let s=r.filter(u=>O.size(u.dims)>0);e.compute(Fu(s,n,a,r[0].dataType),{inputs:s})},Ku=e=>he({axis:e.axis})}),St,kt,It,tn,Et=q(()=>{te(),re(),St=(e,t,r="f32")=>{switch(e.activation){case"Relu":return`value = max(value, ${t}(0.0));`;case"Sigmoid":return`value = (${t}(1.0) / (${t}(1.0) + exp(-value)));`;case"Clip":return`value = clamp(value, ${t}(${r}(uniforms.clip_min)), ${t}(${r}(uniforms.clip_max)));`;case"HardSigmoid":return`value = max(${t}(0.0), min(${t}(1.0), ${r}(uniforms.alpha) * value + ${r}(uniforms.beta)));`;case"LeakyRelu":return`value = select(${r}(uniforms.alpha) * value, value, value >= ${t}(0.0));`;case"Tanh":return`let e2x = exp(-2.0 * abs(value));
              value = sign(value) * (1.0 - e2x) / (1.0 + e2x);
        `;case"":return"";default:throw new Error(`Unsupported activation ${e.activation}`)}},kt=(e,t)=>{e.activation==="Clip"?t.push({type:1,data:e.clipMax},{type:1,data:e.clipMin}):e.activation==="HardSigmoid"?t.push({type:1,data:e.alpha},{type:1,data:e.beta}):e.activation==="LeakyRelu"&&t.push({type:1,data:e.alpha})},It=(e,t)=>{e.activation==="Clip"?t.push({name:"clip_max",type:"f32"},{name:"clip_min",type:"f32"}):e.activation==="HardSigmoid"?t.push({name:"alpha",type:"f32"},{name:"beta",type:"f32"}):e.activation==="LeakyRelu"&&t.push({name:"alpha",type:"f32"})},tn=e=>{let t=(e==null?void 0:e.activation)||"";if(t==="HardSigmoid"){let[r,i]=(e==null?void 0:e.activation_params)||[.2,.5];return{activation:t,alpha:r,beta:i}}else if(t==="Clip"){let[r,i]=(e==null?void 0:e.activation_params)||[gs,ys];return{activation:t,clipMax:i,clipMin:r}}else if(t==="LeakyRelu"){let[r]=(e==null?void 0:e.activation_params)||[.01];return{activation:t,alpha:r}}return{activation:t}}}),Ee,Qu,rn=q(()=>{Ee=(e,t)=>{switch(e){case 1:return t;case 2:return`vec2<${t}>`;case 3:return`vec3<${t}>`;case 4:return`vec4<${t}>`;default:throw new Error(`${e}-component is not supported.`)}},Qu=e=>`
      ${e?"value = value + getBiasByOutputCoords(coords);":""}
      `}),Zu,Im=q(()=>{Zu=e=>`
fn getIndexFromCoords4D(coords : vec4<i32>, shape : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
      shape.y * shape.z * shape.w, shape.z * shape.w, shape.w, 1));
}
fn getOutputIndexFromCoords(coords : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
    i32(${e}.x), i32(${e}.y), i32(${e}.z), 1));
}
`}),ar,nn,an=q(()=>{te(),re(),ne(),Et(),ar=(e,t,r,i,n)=>{let a=i-r;return`
      ${Array.from({length:r}).map((s,u)=>`
      if (${Z(t.shape,u,t.rank)} != 1) {
        ${t.indicesSet(e,u,Z(n,u+a,i))}
      } else {
        ${t.indicesSet(e,u,0)}
      }`).join("")}
`},nn=(e,t,r,i,n=!1,a)=>{let s=e[0].dims,u=e[1].dims,l=s[s.length-2],d=u[u.length-1],h=s[s.length-1],c=ve(d),m=ve(h),y=ve(l),_=O.size(r)/c/y,w=e.length>2,T=i?i.slice(0,-2):r.slice(0,-2),$=[O.size(T),l,d],b=[{type:12,data:_},{type:12,data:l},{type:12,data:d},{type:12,data:h}];kt(t,b),b.push(...Y(T,s,u)),w&&b.push(...Y(e[2].dims)),b.push(...Y($));let I=k=>{let E=Gi("batch_dims",e[0].dataType,T.length),C=R("a",e[0].dataType,s.length,m),A=R("b",e[1].dataType,u.length,c),x=K("output",e[0].dataType,$.length,c),N=ke(x.type.tensor),D=St(t,x.type.value,N),H=[C,A],G="";if(w){let j=n?c:1;H.push(R("bias",e[2].dataType,e[2].dims.length,j)),G=`${n?`value += bias[col / ${j}];`:`value += ${x.type.value}(bias[row + i]);`}`}let Q=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"}];It(t,Q);let M=()=>{let j=`var a_data: ${C.type.value};`;for(let F=0;F<m;F++)j+=`
              let b_data${F} = b[(b_offset + (k + ${F}) * uniforms.N + col) / ${c}];`;for(let F=0;F<y;F++){j+=`a_data = a[(a_offset + (row + ${F}) * uniforms.K + k) / ${m}];`;for(let X=0;X<m;X++)j+=`
            values[${F}] = fma(${A.type.value}(a_data${m===1?"":`[${X}]`}), b_data${X}, values[${F}]);
`}return j};return`
  ${k.registerUniforms(Q).registerInternalVariables(E).declareVariables(...H,x)}
  ${k.mainStart()}
    ${k.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let col = (global_idx % (uniforms.N / ${c})) * ${c};
    var index1 = global_idx / (uniforms.N / ${c});
    let stride1 = uniforms.M / ${y};
    let row = (index1 % stride1) * ${y};
    let batch = index1 / stride1;

    ${r.length===2?"":`let batch_indices = ${E.offsetToIndices("batch")};`}

    var a_indices: ${C.type.indices};
    ${ar("a_indices",C,C.rank-2,E.rank,"batch_indices")}
    ${C.indicesSet("a_indices",C.rank-2,0)}
    ${C.indicesSet("a_indices",C.rank-1,0)}
    let a_offset = ${C.indicesToOffset("a_indices")};

    var b_indices: ${A.type.indices};
    ${ar("b_indices",A,A.rank-2,E.rank,"batch_indices")}
    ${A.indicesSet("b_indices",A.rank-2,0)}
    ${A.indicesSet("b_indices",A.rank-1,0)}
    let b_offset = ${A.indicesToOffset("b_indices")};
    var values: array<${x.type.value}, ${y}>;
    for (var k: u32 = 0u; k < uniforms.K; k = k + ${m}) {
      ${M()}
    }
    for (var i = 0u; i < ${y}u; i++) {
      var value = values[i];
      ${G}
      ${D}
      let cur_indices = ${x.type.indices}(batch, row + i, col);
      let offset = ${x.indicesToOffset("cur_indices")};
      ${x.setByOffset(`offset / ${c}`,"value")};
    }
  }
  `};return{name:"MatMulNaive",shaderCache:{hint:`${t.activation};${c};${m};${y};${n}`,inputDependencies:w?["rank","rank","rank"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:a?a(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(_/64)},programUniforms:b}),getShaderSource:I}}}),Yu,Xu,sn,on,Ju,un,el,Nr,ln=q(()=>{te(),re(),ne(),Et(),an(),rn(),Yu=(e,t)=>e?`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          kStart + inputRow,
          globalRowStart / innerElementSize + inputCol${t?", batchIndices":""});
        `:`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          globalRow + innerRow,
          kStart / innerElementSize + inputCol${t?", batchIndices":""});
        `,Xu=(e,t)=>e?`
        let ACached0 = mm_Asub[k * innerElementSize][localRow];
        let ACached1 = mm_Asub[k * innerElementSize + 1][localRow];
        let ACached2 = mm_Asub[k * innerElementSize + 2][localRow];
        ${t===3?"":"let ACached3 = mm_Asub[k * innerElementSize + 3][localRow];"}
        for (var i = 0; i < rowPerThread; i = i + 1) {
          acc[i] = BCached0 * ACached0[i] + acc[i];
          acc[i] = BCached1 * ACached1[i] + acc[i];
          acc[i] = BCached2 * ACached2[i] + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached3[i] + acc[i];"}
        }`:`
        for (var i = 0; i < rowPerThread; i = i + 1) {
          let ACached = mm_Asub[tileRow + i][k];
          acc[i] = BCached0 * ACached.x + acc[i];
          acc[i] = BCached1 * ACached.y + acc[i];
          acc[i] = BCached2 * ACached.z + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached.w + acc[i];"}
        }`,sn=(e,t,r="f32",i,n=!1,a=32,s=!1,u=32)=>{let l=t[1]*e[1],d=t[0]*e[0],h=n?l:a,c=n?a:l,m=h/t[0],y=a/t[1];if(!((n&&m===4&&e[1]===4||!n&&(m===3||m===4))&&h%t[0]===0&&a%t[1]===0&&e[0]===4))throw new Error(`If transposeA ${n} is true, innerElementSize ${m} and workPerThread[1] ${e[1]} must be 4.
      Otherwise, innerElementSize ${m} must be 3 or 4.
  tileAWidth ${h} must be divisible by workgroupSize[0]${t[0]}. tileInner ${a} must be divisible by workgroupSize[1] ${t[1]}. colPerThread ${e[0]} must be 4.`);return`
var<workgroup> mm_Asub: array<array<vec${m}<${r}>, ${h/m}>, ${c}>;
var<workgroup> mm_Bsub: array<array<vec4<${r}>, ${d/e[0]}>, ${a}>;

const rowPerThread = ${e[1]};
const colPerThread = ${e[0]};
const innerElementSize = ${m};
const tileInner = ${a};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
  let localRow = i32(localId.y);
  let tileRow = localRow * rowPerThread;
  let tileCol = i32(localId.x);

  let globalRow =i32(globalId.y) * rowPerThread;
  let globalCol = i32(globalId.x);
  let batch = ${s?"0":"i32(globalId.z)"};
  ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
  let globalRowStart = i32(workgroupId.y) * ${l};

  let num_tiles = ${s?`${Math.ceil(u/a)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
  var kStart = ${s?`i32(globalId.z) * ${u}`:"0"};

  var acc: array<vec4<${r}>, rowPerThread>;

  // Loop over shared dimension.
  let tileRowB = localRow * ${y};
  for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let inputRow = tileRow + innerRow;
          let inputCol = tileCol;
          ${Yu(n,i)}
      }

      // Load one tile of B into local memory.
      for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
          let inputRow = tileRowB + innerRow;
          let inputCol = tileCol;
          mm_Bsub[inputRow][inputCol] = mm_readB(batch, kStart + inputRow, globalCol${i?", batchIndices":""});
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      for (var k = 0; k < tileInner / innerElementSize; k = k + 1) {
          let BCached0 = mm_Bsub[k * innerElementSize][tileCol];
          let BCached1 = mm_Bsub[k * innerElementSize + 1][tileCol];
          let BCached2 = mm_Bsub[k * innerElementSize + 2][tileCol];
          ${m===3?"":"let BCached3 = mm_Bsub[k * innerElementSize + 3][tileCol];"}

          ${Xu(n,m)}
      }

      workgroupBarrier();
  }

  for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      mm_write(batch, globalRow + innerRow, globalCol, acc[innerRow]);
  }
}`},on=(e,t)=>e?`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              kStart + inputRow,
              globalRowStart + inputCol${t?", batchIndices":""});
            `:`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              globalRowStart + inputRow,
              kStart + inputCol${t?", batchIndices":""});
            `,Ju=e=>e?"let ACached = mm_Asub[k][tileRow + innerRow];":"let ACached = mm_Asub[tileRow + innerRow][k];",un=(e,t,r="f32",i,n=!1,a=32,s=!1,u=32,l=!1)=>{let d=e[1]*t[1],h=e[0]*t[0],c=n?d:a,m=n?a:d;if(!(m%t[1]===0&&c%t[0]===0&&a%t[1]===0))throw new Error(`tileAHight ${m} must be divisible by workgroupSize[1]${t[1]}, tileAWidth ${c} must be divisible by workgroupSize[0]${t[0]}, tileInner ${a} must be divisible by workgroupSize[1]${t[1]}`);let y=m/t[1],_=c/t[0],w=a/t[1],T=l?`
    let localRow = i32(localId.y);
    let localCol = i32(localId.x);
    let globalRowStart = i32(workgroupId.y) * ${d};
    let globalColStart = i32(workgroupId.x) * ${h};

    // Loop over shared dimension.
    for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var inputRow = localRow; inputRow < ${m}; inputRow = inputRow + ${t[1]}) {
        for (var inputCol = localCol; inputCol < ${c}; inputCol = inputCol + ${t[0]}) {
          ${on(n,i)}
        }
      }
      // Load one tile of B into local memory.
      for (var inputRow = localRow; inputRow < ${a}; inputRow = inputRow + ${t[1]}) {
            for (var inputCol = localCol; inputCol < ${h}; inputCol = inputCol + ${t[0]}) {
          mm_Bsub[inputRow][inputCol] = mm_readB(batch,
            kStart + inputRow,
            globalColStart + inputCol${i?", batchIndices":""});
        }
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      var BCached : array<${r}, colPerThread>;
      for (var k = 0; k < tileInner; k = k + 1) {
        for (var inner = 0; inner < colPerThread; inner = inner + 1) {
          BCached[inner] = mm_Bsub[k][localCol + inner * ${t[0]}];
        }
        for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let ACached = ${n?`mm_Asub[k][localRow + innerRow * ${t[1]}];`:`mm_Asub[localRow + innerRow * ${t[1]}][k];`}
          for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
            acc[innerRow][innerCol] = acc[innerRow][innerCol] +
                ACached * BCached[innerCol];
          }
        }
      }
      workgroupBarrier();
    }
    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      let gRow = globalRowStart + localRow + innerRow * ${t[1]};
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        let gCol = globalColStart + localCol + innerCol * ${t[0]};
        mm_write(batch, gRow, gCol, acc[innerRow][innerCol]);
      }
    }
    `:`
let tileRow = i32(localId.y) * rowPerThread;
let tileCol = i32(localId.x) * colPerThread;

let globalRow = i32(globalId.y) * rowPerThread;
let globalCol = i32(globalId.x) * colPerThread;
let globalRowStart = i32(workgroupId.y) * ${d};

let tileRowA = i32(localId.y) * ${y};
let tileColA = i32(localId.x) * ${_};
let tileRowB = i32(localId.y) * ${w};
// Loop over shared dimension.
for (var t = 0; t < num_tiles; t = t + 1) {
  // Load one tile of A into local memory.
  for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < ${_}; innerCol = innerCol + 1) {
      let inputRow = tileRowA + innerRow;
      let inputCol = tileColA + innerCol;
      ${on(n,i)}
    }
  }

  // Load one tile of B into local memory.
  for (var innerRow = 0; innerRow < ${w}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
      let inputRow = tileRowB + innerRow;
      let inputCol = tileCol + innerCol;
      mm_Bsub[inputRow][inputCol] = mm_readB(batch,
        kStart + inputRow,
        globalCol + innerCol${i?", batchIndices":""});
    }
  }
  kStart = kStart + tileInner;
  workgroupBarrier();

  // Compute acc values for a single thread.
  var BCached : array<${r}, colPerThread>;
  for (var k = 0; k < tileInner; k = k + 1) {
    for (var inner = 0; inner < colPerThread; inner = inner + 1) {
      BCached[inner] = mm_Bsub[k][tileCol + inner];
    }

    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      ${Ju(n)}
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        acc[innerRow][innerCol] = acc[innerRow][innerCol] + ACached * BCached[innerCol];
      }
    }
  }

  workgroupBarrier();
}

for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
  for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
    mm_write(batch, globalRow + innerRow, globalCol + innerCol,
        acc[innerRow][innerCol]);
  }
}
`;return`
  var<workgroup> mm_Asub : array<array<${r}, ${c}>, ${m}>;
  var<workgroup> mm_Bsub : array<array<${r}, ${h}>, ${a}>;
  const rowPerThread = ${e[1]};
  const colPerThread = ${e[0]};
  const tileInner = ${a};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
    let batch = ${s?"0":"i32(globalId.z)"};
    ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
    let num_tiles = ${s?`${Math.ceil(u/a)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
    var kStart = ${s?`i32(globalId.z) * ${u}`:"0"};

    var acc : array<array<${r}, colPerThread>, rowPerThread>;
    ${T}
  }
`},el=(e,t,r,i,n=!1)=>{let[a,s,u,l]=i,d=ke(i[0].type.tensor);return`
    fn mm_readA(batch: i32, row: i32, colIn: i32, batchIndices: ${a.type.indices}) -> ${Ee(e,d)} {
      var value = ${Ee(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_a_outer && col < uniforms.dim_inner)
      {
        var aIndices: ${s.type.indices};
        ${ar("aIndices",s,s.rank-2,a.rank,"batchIndices")}
        ${s.indicesSet("aIndices",s.rank-2,"u32(row)")}
        ${s.indicesSet("aIndices",s.rank-1,"u32(colIn)")}
        value = ${s.getByIndices("aIndices")};
      }
      return value;
    }

    fn mm_readB(batch: i32, row: i32, colIn: i32, batchIndices: ${a.type.indices}) -> ${Ee(e,d)} {
      var value = ${Ee(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_inner && col < uniforms.dim_b_outer)
      {
        var bIndices: ${u.type.indices};
        ${ar("bIndices",u,u.rank-2,a.rank,"batchIndices")}
        ${u.indicesSet("bIndices",u.rank-2,"u32(row)")}
        ${u.indicesSet("bIndices",u.rank-1,"u32(colIn)")}
        value = ${u.getByIndices("bIndices")};
      }
      return value;
    }

    fn mm_write(batch: i32, row: i32, colIn: i32, valueIn: ${Ee(e,d)}) {
      let col = colIn * ${e};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer) {
        var value = valueIn;
        let coords = vec3<i32>(batch, row, colIn);
        ${t?`value = value + ${n?"bias[colIn]":`${Ee(e,d)}(bias[row])`};`:""}
        ${r}
        ${l.setByIndices("vec3<u32>(coords)","value")}
      }
    }
    `},Nr=(e,t,r,i,n=!1,a)=>{let s=e[0].dims,u=e[1].dims,l=s.slice(0,-2),d=u.slice(0,-2),h=i?i.slice(0,-2):r.slice(0,-2),c=O.size(h),m=s[s.length-2],y=s[s.length-1],_=u[u.length-1],w=y%4===0&&_%4===0,T=m<=8?[4,1,1]:[4,4,1],$=[8,8,1],b=[Math.ceil(_/$[0]/T[0]),Math.ceil(m/$[1]/T[1]),Math.ceil(c/$[2]/T[2])],I=w?4:1,k=[...l,m,y/I],E=k.length,C=[...d,y,_/I],A=C.length,x=[c,m,_/I],N=[{type:6,data:m},{type:6,data:_},{type:6,data:y}];kt(t,N),N.push(...Y(h,k,C));let D=["rank","rank"],H=e.length>2;H&&(N.push(...Y(e[2].dims)),D.push("rank")),N.push(...Y(x));let G=Q=>{let M=h.length,j=Gi("batchDims",e[0].dataType,M,1),F=ke(e[0].dataType),X=R("a",e[0].dataType,E,I),le=R("b",e[1].dataType,A,I),L=K("result",e[0].dataType,x.length,I),ge=[X,le];if(H){let $e=n?I:1;ge.push(R("bias",e[2].dataType,e[2].dims.length,$e))}let P=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"}];It(t,P);let U=ke(L.type.tensor),J=St(t,L.type.value,U),ee=el(I,H,J,[j,X,le,L],n);return`
  ${Q.registerUniforms(P).registerInternalVariables(j).declareVariables(...ge,L)}
  ${ee}
  ${w?sn(T,$,F,j):un(T,$,F,j)}
                   `};return{name:"MatMul",shaderCache:{hint:`${T};${t.activation};${w};${n}`,inputDependencies:D},getRunData:()=>({outputs:[{dims:a?a(r):r,dataType:e[0].dataType}],dispatchGroup:{x:b[0],y:b[1],z:b[2]},programUniforms:N}),getShaderSource:G}}}),tl,rl,Em=q(()=>{te(),tt(),ne(),Et(),rn(),Im(),ln(),tl=(e,t,r,i,n=!1,a,s=4,u=4,l=4,d="f32")=>{let h=N=>{switch(N){case 1:return"resData = x[xIndex];";case 3:return`resData = vec3<${d}>(x[xIndex], x[xIndex + 1], x[xIndex + 2]);`;case 4:return"resData = x[xIndex / 4];";default:throw new Error(`innerElementSize ${N} is not supported.`)}},c=N=>{switch(N){case 1:return"return w[row * i32(uniforms.w_shape[3]) + colIn];";case 4:return"return w[row * i32(uniforms.w_shape[3]) / 4 + colIn];";default:throw new Error(`innerElementSize ${N} is not supported.`)}},m=e?`
    let coord = vec4<i32>(batch, xRow, xCol, xCh);
    `:`
    let coord = vec4<i32>(batch, xCh, xRow, xCol);
    `,y=e?`
    let coords = vec4<i32>(
      batch,
      row / outWidth,
      row % outWidth,
      col);
    `:`
    let coords = vec4<i32>(
      batch,
      row,
      col / outWidth,
      col % outWidth);
    `,_=e?"i32(uniforms.x_shape[1])":"i32(uniforms.x_shape[2])",w=e?"i32(uniforms.x_shape[2])":"i32(uniforms.x_shape[3])",T=e?"row":"col",$=e?"col":"row",b=`
    let inChannels = i32(uniforms.w_shape[2]);
    let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
    let outRow = ${T} / outWidth;
    let outCol = ${T} % outWidth;

    let WRow = ${$} / (i32(uniforms.w_shape[1]) * inChannels);
    let WCol = ${$} / inChannels % i32(uniforms.w_shape[1]);
    let xRow = outRow * uniforms.stride[0] + uniforms.dilation[0] * WRow - uniforms.pad[0];
    let xCol = outCol * uniforms.stride[1] + uniforms.dilation[1] * WCol - uniforms.pad[1];
    let xCh = ${$} % inChannels;
    var resData = ${Ee(s,d)}(0.0);
    // The bounds checking is always needed since we use it to pad zero for
    // the 'same' padding type.
    if (xRow >= 0 && xRow < ${_} && xCol >= 0 && xCol < ${w}) {
      ${m}
      let xIndex = getIndexFromCoords4D(coord, vec4<i32>(uniforms.x_shape));
      ${h(s)}
    }
    return resData;`,I=e?t&&i?`
    let col = colIn * ${s};
    ${b}`:`
    let col = colIn * ${s};
    if (row < uniforms.dim_a_outer && col < uniforms.dim_inner) {
      ${b}
    }
    return ${Ee(s,d)}(0.0);`:i&&r?`
    let col = colIn * ${s};
    ${b}`:`
    let col = colIn * ${s};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${b}
    }
    return ${Ee(s,d)}(0.0);`,k=e?i&&r?c(u):`
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${c(u)}
    }
    return ${Ee(u,d)}(0.0);`:`
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_a_outer) {
      ${c(u)}
    }
    return ${Ee(u,d)}(0.0);`,E=Ee(l,d),C=Ee(e?s:u,d),A=Ee(e?u:s,d),x=St(a,E,d);return`
    fn mm_readA(batch: i32, row : i32, colIn : i32) -> ${C} {
      ${e?I:k}
    }

    fn mm_readB(batch: i32, row : i32, colIn : i32) -> ${A} {
      ${e?k:I}
    }

    fn mm_write(batch: i32, row : i32, colIn : i32, valueIn : ${E}) {
      let col = colIn * ${l};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer)
      {
      var value = valueIn;
      let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
      ${y}
      ${Qu(n)}
      ${x}
      setOutputAtCoords(coords[0], coords[1], coords[2], coords[3], value);
      }
    }`},rl=(e,t,r,i,n,a,s,u,l)=>{let d=t.format==="NHWC",h=d?e[0].dims[3]:e[0].dims[1],c=r[0],m=d?r[2]:r[3],y=d?r[1]:r[2],_=d?r[3]:r[1],w=d&&(h%4===0||h%3===0)&&_%4===0,T=d?_:m*y,$=d?m*y:_,b=[8,8,1],I=i<=8?[4,1,1]:[4,4,1],k=[Math.ceil(T/b[0]/I[0]),Math.ceil($/b[1]/I[1]),Math.ceil(c/b[2]/I[2])];de("verbose",()=>`[conv2d_mm_webgpu] dispatch = ${k}`);let E=w?d&&h%4!==0?3:4:1,C=b[1]*I[1],A=b[0]*I[0],x=Math.max(b[0]*E,b[1]),N=i%C===0,D=n%A===0,H=a%x===0,G=w?[E,4,4]:[1,1,1],Q=[{type:6,data:i},{type:6,data:n},{type:6,data:a},{type:6,data:[t.pads[0],t.pads[1]]},{type:6,data:t.strides},{type:6,data:t.dilations}];kt(t,Q),Q.push(...Y(e[0].dims,e[1].dims));let M=["rank","rank"];s&&(Q.push(...Y(e[2].dims)),M.push("rank")),Q.push(...Y(r));let j=F=>{let X=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"},{name:"pad",type:"i32",length:2},{name:"stride",type:"i32",length:2},{name:"dilation",type:"i32",length:2}];It(t,X);let le=w?4:1,L=ke(e[0].dataType),ge=`
      fn setOutputAtIndex(flatIndex : i32, value : ${w?`vec4<${L}>`:L}) {
        result[flatIndex] = ${w?`vec4<${L}>`:L}(value);
      }
      fn setOutputAtCoords(d0 : i32, d1 : i32, d2 : i32, d3 : i32, value : ${w?`vec4<${L}>`:L}) {
        let flatIndex = getOutputIndexFromCoords(vec4<i32>(d0, d1, d2, d3));
        setOutputAtIndex(flatIndex ${w?"/ 4":""}, value);
      }`,P=R("x",e[0].dataType,e[0].dims.length,E===3?1:E),U=R("w",e[1].dataType,e[1].dims.length,le),J=[P,U],ee=K("result",e[0].dataType,r.length,le);if(s){let $e=R("bias",e[2].dataType,e[2].dims.length,le);J.push($e),ge+=`
        fn getBiasByOutputCoords(coords : vec4<i32>) -> ${w?`vec4<${L}>`:L} {
          return bias[coords.${d?"w":"y"}${w?"/ 4":""}];
        }`}return`
        ${Zu("uniforms.result_strides")}
        //struct Uniforms { xShape : vec4<i32>, wShape : vec4<i32>, outShape : vec4<i32>,
        //  outShapeStrides: vec3<i32>, filterDims : vec2<i32>, pad : vec2<i32>, stride : vec2<i32>,
        //  dilation : vec2<i32>, dimAOuter : i32, dimBOuter : i32, dimInner : i32 };
        ${F.registerUniforms(X).declareVariables(...J,ee)}
        ${ge}
        ${tl(d,N,D,H,s,t,G[0],G[1],G[2],L)}
        ${w?sn(I,b,L,void 0,!d,x):un(I,b,L,void 0,!d,x,!1,void 0,u)}`};return{name:"Conv2DMatMul",shaderCache:{hint:`${t.cacheKey};${E};${w};${N};${D};${H};${C};${A};${x}`,inputDependencies:M},getRunData:()=>({outputs:[{dims:l?l(r):r,dataType:e[0].dataType}],dispatchGroup:{x:k[0],y:k[1],z:k[2]},programUniforms:Q}),getShaderSource:j}}}),il,dn,sr,nl,pn,al,sl,ol,zm=q(()=>{te(),tt(),re(),ne(),Et(),rn(),il=e=>{let t=1;for(let r=0;r<e.length;r++)t*=e[r];return t},dn=e=>typeof e=="number"?[e,e,e]:e,sr=(e,t)=>t<=1?e:e+(e-1)*(t-1),nl=(e,t,r,i=1)=>{let n=sr(t,i);return Math.floor((e[0]*(r-1)-r+n)/2)},pn=(e,t,r,i,n)=>{n==null&&(n=nl(e,t[0],i[0]));let a=[0,0,0,r];for(let s=0;s<3;s++)e[s]+2*n>=t[s]&&(a[s]=Math.trunc((e[s]-t[s]+2*n)/i[s]+1));return a},al=(e,t,r,i,n,a,s,u,l,d)=>{let h,c,m,y;if(e==="VALID"&&(e=0),typeof e=="number"){h={top:e,bottom:e,left:e,right:e,front:e,back:e};let _=pn([t,r,i,1],[u,l,d],1,[n,a,s],e);c=_[0],m=_[1],y=_[2]}else if(Array.isArray(e)){if(!e.every((w,T,$)=>w===$[0]))throw Error(`Unsupported padding parameter: ${e}`);h={top:e[0],bottom:e[1],left:e[2],right:e[3],front:e[4],back:e[5]};let _=pn([t,r,i,1],[u,l,d],1,[n,a,s],e[0]);c=_[0],m=_[1],y=_[2]}else if(e==="SAME_UPPER"){c=Math.ceil(t/n),m=Math.ceil(r/a),y=Math.ceil(i/s);let _=(c-1)*n+u-t,w=(m-1)*a+l-r,T=(y-1)*s+d-i,$=Math.floor(_/2),b=_-$,I=Math.floor(w/2),k=w-I,E=Math.floor(T/2),C=T-E;h={top:I,bottom:k,left:E,right:C,front:$,back:b}}else throw Error(`Unknown padding parameter: ${e}`);return{padInfo:h,outDepth:c,outHeight:m,outWidth:y}},sl=(e,t,r,i,n,a=!1,s="channelsLast")=>{let u,l,d,h,c;if(s==="channelsLast")[u,l,d,h,c]=e;else if(s==="channelsFirst")[u,c,l,d,h]=e;else throw new Error(`Unknown dataFormat ${s}`);let[m,,y,_,w]=t,[T,$,b]=dn(r),[I,k,E]=dn(i),C=sr(y,I),A=sr(_,k),x=sr(w,E),{padInfo:N,outDepth:D,outHeight:H,outWidth:G}=al(n,l,d,h,T,$,b,C,A,x),Q=a?m*c:m,M=[0,0,0,0,0];return s==="channelsFirst"?M=[u,Q,D,H,G]:s==="channelsLast"&&(M=[u,D,H,G,Q]),{batchSize:u,dataFormat:s,inDepth:l,inHeight:d,inWidth:h,inChannels:c,outDepth:D,outHeight:H,outWidth:G,outChannels:Q,padInfo:N,strideDepth:T,strideHeight:$,strideWidth:b,filterDepth:y,filterHeight:_,filterWidth:w,effectiveFilterDepth:C,effectiveFilterHeight:A,effectiveFilterWidth:x,dilationDepth:I,dilationHeight:k,dilationWidth:E,inShape:e,outShape:M,filterShape:t}},ol=(e,t,r,i,n,a)=>{let s=a==="channelsLast";s?e[0].dims[3]:e[0].dims[1];let u=[64,1,1],l={x:r.map((T,$)=>$)},d=[Math.ceil(il(l.x.map(T=>r[T]))/u[0]),1,1];de("verbose",()=>`[conv3d_naive_webgpu] dispatch = ${d}`);let h=1,c=O.size(r),m=[{type:12,data:c},{type:12,data:i},{type:12,data:n},{type:12,data:t.strides},{type:12,data:t.dilations}];kt(t,m),m.push(...Y(e[0].dims,e[1].dims));let y=["rank","rank"],_=e.length===3;_&&(m.push(...Y(e[2].dims)),y.push("rank")),m.push(...Y(r));let w=T=>{let $=[{name:"output_size",type:"u32"},{name:"filter_dims",type:"u32",length:i.length},{name:"pads",type:"u32",length:n.length},{name:"strides",type:"u32",length:t.strides.length},{name:"dilations",type:"u32",length:t.dilations.length}];It(t,$);let b=1,I=ke(e[0].dataType),k=R("x",e[0].dataType,e[0].dims.length,h),E=R("W",e[1].dataType,e[1].dims.length,b),C=[k,E],A=K("result",e[0].dataType,r.length,b),x="";if(_){let H=R("bias",e[2].dataType,e[2].dims.length,b);C.push(H),x+=`
        fn getBiasByOutputCoords(coords : array<u32, 5>) -> ${I} {
          return bias[${s?Z("coords",4,5):Z("coords",1,5)}];
        }`}let N=Ee(h,I),D=St(t,N,I);return`
            ${x}
            fn getX(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${k.getByIndices("aIndices")};
            }
            fn getW(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${E.getByIndices("aIndices")};
            }
          ${T.registerUniforms($).declareVariables(...C,A)}
          ${T.mainStart()}
          ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
              let coords = ${A.offsetToIndices("global_idx")};
              let batch = ${Z("coords",0,k.rank)};
              let d2 = ${s?Z("coords",k.rank-1,k.rank):Z("coords",1,k.rank)};
              let xFRCCorner = vec3<u32>(${s?Z("coords",1,k.rank):Z("coords",2,k.rank)},
              ${s?Z("coords",2,k.rank):Z("coords",3,k.rank)},
              ${s?Z("coords",3,k.rank):Z("coords",4,k.rank)}) * uniforms.strides - uniforms.pads;
              let xFCorner = xFRCCorner.x;
              let xRCorner = xFRCCorner.y;
              let xCCorner = xFRCCorner.z;
              let xShapeY = ${s?Z("uniforms.x_shape",1,k.rank):Z("uniforms.x_shape",2,k.rank)};
              let xShapeZ = ${s?Z("uniforms.x_shape",2,k.rank):Z("uniforms.x_shape",3,k.rank)};
              let xShapeW = ${s?Z("uniforms.x_shape",3,k.rank):Z("uniforms.x_shape",4,k.rank)};
              let xShapeU = ${s?Z("uniforms.x_shape",4,k.rank):Z("uniforms.x_shape",1,k.rank)};
              let inputDepthNearestVec4 = (xShapeU / 4) * 4;
              let inputDepthVec4Remainder = xShapeU % 4;

              var value = 0.0;
              for (var wF = 0u; wF < uniforms.filter_dims[0]; wF++) {
                let xF = xFCorner + wF * uniforms.dilations[0];
                if (xF < 0 || xF >= xShapeY) {
                  continue;
                }

                for (var wR = 0u; wR < uniforms.filter_dims[1]; wR++) {
                  let xR = xRCorner + wR * uniforms.dilations[1];
                  if (xR < 0 || xR >= xShapeZ) {
                    continue;
                  }

                  for (var wC = 0u; wC < uniforms.filter_dims[2]; wC++) {
                    let xC = xCCorner + wC * uniforms.dilations[2];
                    if (xC < 0 || xC >= xShapeW) {
                      continue;
                    }

                    for (var d1 = 0u; d1 < inputDepthNearestVec4; d1 += 4) {
                      ${s?`let xValues = vec4<f32>(
                               getX(batch, xF, xR, xC, d1),
                               getX(batch, xF, xR, xC, d1 + 1),
                               getX(batch, xF, xR, xC, d1 + 2),
                               getX(batch, xF, xR, xC, d1 + 3));
                            `:`let xValues = vec4<f32>(
                               getX(batch, d1, xF, xR, xC),
                               getX(batch, d1 + 1, xF, xR, xC),
                               getX(batch, d1 + 2, xF, xR, xC),
                               getX(batch, d1 + 3, xF, xR, xC));
                            `}
                            let wValues = vec4<f32>(
                              getW(d2, d1, wF, wR, wC),
                              getW(d2, d1 + 1, wF, wR, wC),
                              getW(d2, d1 + 2, wF, wR, wC),
                              getW(d2, d1 + 3, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                    if (inputDepthVec4Remainder == 1) {
                        ${s?`value += getX(batch, xF, xR, xC, inputDepthNearestVec4)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`:`value += getX(batch, inputDepthNearestVec4, xF, xR, xC)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`}
                    } else if (inputDepthVec4Remainder == 2) {
                      ${s?`let xValues = vec2<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1));
                      `:`let xValues = vec2<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC));
                    `}
                    let wValues = vec2<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC));
                      value += dot(xValues, wValues);
                    } else if (inputDepthVec4Remainder == 3) {
                      ${s?`let xValues = vec3<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 2));
                      `:`let xValues = vec3<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 2, xF, xR, xC));
                    `}
                    let wValues = vec3<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 2, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                  }
                }
              }
              ${_?"value = value + getBiasByOutputCoords(coords)":""};
              ${D}
              result[global_idx] = f32(value);
          }`};return{name:"Conv3DNaive",shaderCache:{hint:`${t.cacheKey};${s};${h};${_}`,inputDependencies:y},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:d[0],y:d[1],z:d[2]},programUniforms:m}),getShaderSource:w}}}),ul,ll,Cm=q(()=>{te(),re(),ne(),Et(),ul=(e,t,r,i)=>{let n=e.length>2,a=n?"value += b[output_channel];":"",s=e[0].dims,u=e[1].dims,l=t.format==="NHWC",d=l?r[3]:r[1],h=d/t.group,c=l&&h>=4?ve(d):1,m=O.size(r)/c,y=[{type:12,data:m},{type:12,data:t.dilations},{type:12,data:[t.strides[0],t.strides[1]]},{type:12,data:[t.pads[0],t.pads[1]]},{type:12,data:h}];kt(t,y),y.push(...Y(s,[u[0],u[1],u[2],u[3]/c]));let _=n?["rank","rank","rank"]:["rank","rank"];y.push(...Y([r[0],r[1],r[2],r[3]/c]));let w=T=>{let $=K("output",e[0].dataType,r.length,c),b=ke($.type.tensor),I=St(t,$.type.value,b),k=R("x",e[0].dataType,s.length),E=R("w",e[1].dataType,u.length,c),C=[k,E];n&&C.push(R("b",e[2].dataType,e[2].dims,c));let A=[{name:"output_size",type:"u32"},{name:"dilations",type:"u32",length:t.dilations.length},{name:"strides",type:"u32",length:2},{name:"pads",type:"u32",length:2},{name:"output_channels_per_group",type:"u32"}];It(t,A);let x=l?`
      for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[0]; wHeight++) {
        let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

        if (xHeight < 0u || xHeight >= uniforms.x_shape[1]) {
          continue;
        }

        for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[1]; wWidth++) {
          let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
          if (xWidth < 0u || xWidth >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[2]; wInChannel++) {
            let input_channel = in_channel_offset + wInChannel;
            let xVal = ${k.get("batch","xHeight","xWidth","input_channel")};
            let wVal = ${E.get("wHeight","wWidth","wInChannel","output_channel")};
            value += xVal * wVal;
          }
        }
      }
      `:`
      for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[1]; wInChannel++) {
        let input_channel = in_channel_offset + wInChannel;
        for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[2]; wHeight++) {
          let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

          if (xHeight < 0u || xHeight >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[3]; wWidth++) {
            let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
            if (xWidth < 0u || xWidth >= uniforms.x_shape[3]) {
              continue;
            }

            let xVal = ${k.get("batch","input_channel","xHeight","xWidth")};
            let wVal = ${E.get("output_channel","wInChannel","wHeight","wWidth")};
            value += xVal * wVal;
          }
        }
      }
      `;return`
  ${T.registerUniforms(A).declareVariables(...C,$)}

  ${T.mainStart()}
    ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let outputIndices = ${$.offsetToIndices("global_idx")};
    let batch: u32 = outputIndices[0];
    let output_channel: u32 = outputIndices[${l?3:1}];
    let xRCCorner: vec2<u32> = vec2<u32>(outputIndices[${l?1:2}], outputIndices[${l?2:3}]) * uniforms.strides - uniforms.pads;
    let group_id: u32 = output_channel * ${c} / uniforms.output_channels_per_group;
    var in_channel_offset = group_id * uniforms.w_shape[${l?2:1}];

    var value: ${$.type.value} = ${$.type.value}(0);
    ${x}
    ${a}
    ${I}
    ${$.setByOffset("global_idx","value")}
  }`};return{name:"GroupedConv",shaderCache:{hint:`${t.cacheKey}_${c}`,inputDependencies:_},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(m/64)},programUniforms:y}),getShaderSource:w}},ll=(e,t,r,i)=>{let n=e.length>2,a=ve(r[3]),s=ve(r[2]),u=O.size(r)/a/s,l=[e[0].dims[0],e[0].dims[1],e[0].dims[2],e[0].dims[3]/a],d=[e[1].dims[0],e[1].dims[1],e[1].dims[2],e[1].dims[3]/a],h=[r[0],r[1],r[2],r[3]/a],c=[{type:12,data:u},{type:6,data:[t.strides[0],t.strides[1]]},{type:6,data:[t.pads[0],t.pads[1]]}];kt(t,c),c.push(...Y(l,d,h));let m=(s-1)*t.strides[1]+d[1],y=_=>{let w=K("output",e[0].dataType,h.length,a),T=ke(w.type.tensor),$=St(t,w.type.value,T),b=R("x",e[0].dataType,l.length,a),I=R("w",e[1].dataType,d.length,a),k=[b,I];n&&k.push(R("b",e[2].dataType,e[2].dims,a));let E=n?"value += b[output_channel];":"",C=[{name:"output_size",type:"u32"},{name:"strides",type:"i32",length:2},{name:"pads",type:"i32",length:2}];return It(t,C),`
  ${_.registerUniforms(C).declareVariables(...k,w)}
  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let width0 = uniforms.output_shape[3];
    let output_channel = global_idx % width0;
    var index1 = global_idx / width0;
    let width1 = uniforms.output_shape[2] / ${s}u;
    let col = (index1 % width1) * ${s}u;
    index1 = index1 / width1;
    let row = index1 % uniforms.output_shape[1];
    let batch = index1 / uniforms.output_shape[1];

    let x_corner = vec2<i32>(i32(row), i32(col)) * uniforms.strides - uniforms.pads;

    var x_vals: array<${b.type.value}, ${m}>;
    var values: array<${w.type.value}, ${s}>;
    let input_channel = output_channel;
    // Use constant instead of uniform can give better performance for w's height/width.
    for (var w_height: u32 = 0u; w_height < ${d[0]}; w_height++) {
      let x_height = x_corner.x + i32(w_height);
      if (x_height >= 0 && u32(x_height) < uniforms.x_shape[1]) {
        for (var i = 0; i < ${m}; i++) {
          let x_width = x_corner.y + i;
          if (x_width >= 0 && u32(x_width) < uniforms.x_shape[2]) {
            x_vals[i] = ${b.get("batch","u32(x_height)","u32(x_width)","input_channel")};
          } else {
            x_vals[i] = ${b.type.value}(0);
          }
        }
        for (var w_width: u32 = 0u; w_width < ${d[1]}; w_width++) {
          let w_val = ${I.get("w_height","w_width","0","output_channel")};
          for (var i = 0u; i < ${s}u; i++) {
            values[i] = fma(x_vals[i * u32(uniforms.strides[1]) + w_width], w_val, values[i]);
          }
        }
      }
    }

    for (var i = 0u; i < ${s}u; i++) {
      var value = values[i];
      ${E}
      ${$}
      ${w.set("batch","row","col + i","output_channel","value")};
    }
  }`};return{name:"GroupedConv-Vectorize",shaderCache:{hint:`${t.cacheKey};${a};${s};${m};${d[0]};${d[1]}`,inputDependencies:n?["rank","rank","type"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:c}),getShaderSource:y}}}),dl,Dr,pl,Pr,cn,hn,cl,hl,fn,Am=q(()=>{re(),Em(),zm(),ln(),Cm(),Et(),an(),ut(),dl=(e,t,r,i,n,a)=>{let s=e[0],u=e.slice(a?1:2,a?3:4),l=u.length,d=t[0],h=t.slice(2).map((m,y)=>m+(m-1)*(r[y]-1)),c=u.map((m,y)=>m+i[y]+i[y+l]).map((m,y)=>Math.floor((m-h[y]+n[y])/n[y]));return c.splice(0,0,s),c.splice(a?3:1,0,d),c},Dr=[2,3,1,0],pl=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length>5)throw new Error("greater than 5D is not supported");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[1]*t.group;if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");if(e.length===3&&(e[2].dims.length!==1||e[1].dims[0]!==e[2].dims[0]))throw new Error("invalid bias");let n=e[0].dims.length-2;if(t.dilations.length!==n)throw new Error(`dilations should be ${n}D`);if(t.strides.length!==n)throw new Error(`strides should be ${n}D`);if(t.pads.length!==n*2)throw new Error(`pads should be ${n*2}D`);if(t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape")},Pr=(e,t)=>{let r=e.kernelShape.slice();r.length<t[1].dims.length-2&&r.push(...Array(t[1].dims.length-2-r.length).fill(0));for(let a=2;a<t[1].dims.length;++a)r[a-2]===0&&(r[a-2]=t[1].dims[a]);let i=e.pads.slice();zr.adjustPadsBasedOnAutoPad(t[0].dims,e.strides,e.dilations,r,i,e.format==="NHWC",e.autoPad);let n=Object.assign({},e);return Object.assign(n,{kernelShape:r,pads:i}),n},cn=e=>{let t=tn(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],n=e.dilations,a=e.group,s=e.kernel_shape,u=e.pads,l=e.strides,d=e.w_is_const();return{autoPad:i,format:r,dilations:n,group:a,kernelShape:s,pads:u,strides:l,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},hn=(e,t,r,i)=>{let n=r.format==="NHWC",a=dl(t[0].dims,t[1].dims,r.dilations,r.pads,r.strides,n);if(r.group!==1){let C=[t[0]];if(n){let A=e.kernelCustomData.wT??e.compute(Re(t[1],Dr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=A),C.push(A)}else C.push(t[1]);t.length===3&&C.push(t[2]),!e.adapterInfo.isArchitecture("ampere")&&n&&t[1].dims[0]===r.group&&t[1].dims[1]===1&&r.dilations[0]===1&&r.dilations[1]===1?e.compute(ll(C,r,a,i),{inputs:C}):e.compute(ul(C,r,a,i),{inputs:C});return}let s=t.length===3,u=t[0].dims[n?1:2],l=t[0].dims[n?2:3],d=t[0].dims[n?3:1],h=t[1].dims[2],c=t[1].dims[3],m=a[n?1:2],y=a[n?2:3],_=a[n?3:1],w=n&&h===u&&c===l&&r.pads[0]===0&&r.pads[1]===0;if(w||h===1&&c===1&&r.dilations[0]===1&&r.dilations[1]===1&&r.strides[0]===1&&r.strides[1]===1&&r.pads[0]===0&&r.pads[1]===0){let C=a[0],A,x,N,D=[];if(n){let Q=e.kernelCustomData.wT??e.compute(Re(t[1],Dr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];if(r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=Q),w){let M=u*l*d;A=t[0].reshape([1,C,M]),x=Q.reshape([1,M,_]),N=[1,C,_]}else A=t[0].reshape([C,u*l,d]),x=Q.reshape([1,d,_]),N=[C,m*y,_];D.push(A),D.push(x)}else A=t[0].reshape([C,d,u*l]),x=t[1].reshape([1,_,d]),N=[C,_,m*y],D.push(x),D.push(A);s&&D.push(t[2]);let H=N[2],G=D[0].dims[D[0].dims.length-1];H<8&&G<8?e.compute(nn(D,r,a,N,n,i),{inputs:D}):e.compute(Nr(D,r,a,N,n,i),{inputs:D});return}let T=!0,$=e.kernelCustomData.wT??e.compute(Re(t[1],Dr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=$);let b=[t[0],$];s&&b.push(t[2]);let I=n?m*y:_,k=n?_:m*y,E=h*c*d;e.compute(rl(b,r,a,I,k,E,s,T,i),{inputs:b})},cl=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let n=[0,t.pads[0],0,t.pads[1]],a=[1].concat(t.strides),s=[1].concat(t.dilations),u=[1].concat(t.kernelShape),l=Pr({...t,pads:n,strides:a,dilations:s,kernelShape:u},i);hn(e,i,l,d=>r?[d[0],d[2],d[3]]:[d[0],d[1],d[3]])},hl=(e,t,r)=>{let i=r.format==="NHWC"?"channelsLast":"channelsFirst",n=Pr(r,t),a=r.autoPad==="NOTSET"?r.pads:r.autoPad,s=sl(t[0].dims,t[1].dims,r.strides,r.dilations,a,!1,i);e.compute(ol(t,n,s.outShape,[s.filterDepth,s.filterHeight,s.filterWidth],[s.padInfo.front,s.padInfo.top,s.padInfo.left],i))},fn=(e,t)=>{if(pl(e.inputs,t),e.inputs[0].dims.length===3)cl(e,t);else if(e.inputs[0].dims.length===5)hl(e,e.inputs,t);else{let r=Pr(t,e.inputs);hn(e,e.inputs,r)}}}),fl,Om=q(()=>{te(),tt(),re(),ne(),fl=(e,t,r)=>{let i=e.length>2,n=t.outputShape,a=t.format==="NHWC",s=t.group,u=e[1].dims,l=u[2]/s,d=u[3],h=a?ve(l):1,c=a&&d===1&&l>=4,m=c?Math.floor(l/4)*4:Math.floor(l/h)*h,y=l-m,_=a?ve(d):1,w=a?d===1?h:_:1,T=O.size(n)/_,$=[Math.ceil(T/64),1,1];de("verbose",()=>`[conv2d_backprop_webgpu] dispatch = ${$}`);let b=["rank","rank"],I=[t.strides[0],t.strides[1]],k=[t.kernelShape[a?1:2],t.kernelShape[a?2:3]],E=[t.dilations[0],t.dilations[1]],C=[k[0]+(t.dilations[0]<=1?0:(t.kernelShape[a?1:2]-1)*(t.dilations[0]-1)),k[1]+(t.dilations[1]<=1?0:(t.kernelShape[a?2:3]-1)*(t.dilations[1]-1))],A=[C[0]-1-Math.floor((t.pads[0]+t.pads[2])/2),C[1]-1-Math.floor((t.pads[1]+t.pads[3])/2)],x=[{type:12,data:T},{type:12,data:I},{type:12,data:k},{type:12,data:E},{type:12,data:C},{type:6,data:A},{type:12,data:m},{type:12,data:l},{type:12,data:d},...Y(e[0].dims,e[1].dims)];i&&(x.push(...Y(e[2].dims)),b.push("rank")),x.push(...Y(n));let N=D=>{let H=[{name:"output_size",type:"u32"},{name:"strides",type:"u32",length:I.length},{name:"filter_dims",type:"u32",length:k.length},{name:"dilations",type:"u32",length:k.length},{name:"effective_filter_dims",type:"u32",length:C.length},{name:"pads",type:"i32",length:A.length},{name:"input_channels_per_group_int",type:"u32"},{name:"input_channels_per_group",type:"u32"},{name:"output_channels_per_group",type:"u32"}],G=ke(e[0].dataType),Q=a?1:2,M=a?2:3,j=a?3:1,F=R("W",e[1].dataType,e[1].dims.length,w),X=R("Dy",e[0].dataType,e[0].dims.length,h),le=[X,F];i&&le.push(R("bias",e[2].dataType,[n[j]].length,_));let L=K("result",e[0].dataType,n.length,_),ge=()=>{let J="";if(c)h===4?J+=`
        let xValue = ${X.getByOffset("x_offset")};
        let wValue = ${F.getByOffset("w_offset")};
        dotProd = dotProd + dot(xValue, wValue);
        x_offset += 1u;
        w_offset += 1u;`:h===2?J+=`
          dotProd = dotProd + dot(vec4<${G}>(${X.getByOffset("x_offset")}, ${X.getByOffset("x_offset + 1u")}), vec4<${G}>(${F.getByOffset("w_offset")}, ${F.getByOffset("w_offset + 1u")}));
          x_offset += 2u;
          w_offset += 2u;`:h===1&&(J+=`
          dotProd = dotProd + dot(vec4<${G}>(${X.getByOffset("x_offset")}, ${X.getByOffset("x_offset + 1u")}, ${X.getByOffset("x_offset + 2u")}, ${X.getByOffset("x_offset + 3u")}), vec4<${G}>(${F.getByOffset("w_offset")}, ${F.getByOffset("w_offset + 1u")}, ${F.getByOffset("w_offset + 2u")}, ${F.getByOffset("w_offset + 3u")}));
          x_offset += 4u;
          w_offset += 4u;`);else if(J+=`
                  let xValue = ${a?X.getByOffset(`${X.indicesToOffset(`${X.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${h}`):X.get("batch","inputChannel","idyR","idyC")};
        `,h===1)J+=`
          let w_offset = ${F.indicesToOffset(`${F.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel, wOutChannel)`)};
          let wValue = ${F.getByOffset(`w_offset / ${w}`)};
          dotProd = dotProd + xValue * wValue;`;else for(let ee=0;ee<h;ee++)J+=`
            let wValue${ee} = ${F.getByOffset(`${F.indicesToOffset(`${F.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel + ${ee}, wOutChannel)`)} / ${w}`)};
            dotProd = dotProd + xValue[${ee}] * wValue${ee};`;return J},P=()=>{if(y===0)return"";if(!c)throw new Error(`packInputAs4 ${c} is not true.`);let J="";if(h===1){J+="dotProd = dotProd";for(let ee=0;ee<y;ee++)J+=`
            + ${X.getByOffset(`x_offset + ${ee}`)} * ${F.getByOffset(`w_offset + ${ee}`)}`;J+=";"}else if(h===2){if(y!==2)throw new Error(`Invalid inputChannelsRemainder ${y}.`);J+=`
          let xValue = ${X.getByOffset("x_offset")};
          let wValue = ${F.getByOffset("w_offset")};
          dotProd = dotProd + dot(xValue, wValue);`}return J},U=`
            let outputIndices = ${L.offsetToIndices(`global_idx * ${_}`)};
            let batch = ${L.indicesGet("outputIndices",0)};
            let d1 = ${L.indicesGet("outputIndices",j)};
            let r = ${L.indicesGet("outputIndices",Q)};
            let c = ${L.indicesGet("outputIndices",M)};
            let dyCorner = vec2<i32>(i32(r), i32(c)) - uniforms.pads;
            let dyRCorner = dyCorner.x;
            let dyCCorner = dyCorner.y;
            let groupId = d1 / uniforms.output_channels_per_group;
            let wOutChannel = d1 - groupId * uniforms.output_channels_per_group;
            // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
            // ? = to be determined. : = across all values in that axis.
            var dotProd = ${L.type.value}(0.0);
            var wR: u32 = 0;
            if (uniforms.dilations.x == 1) {
              // Minimum wR >= 0 that satisfies (dyRCorner + wR) % (uniforms.strides.x) == 0
              wR = u32(((dyRCorner + i32(uniforms.strides.x) - 1) / i32(uniforms.strides.x)) * i32(uniforms.strides.x) - dyRCorner);
            }
            for (; wR < uniforms.effective_filter_dims.x; wR = wR + 1) {
              if (wR % uniforms.dilations.x != 0) {
                continue;
              }
              let dyR = (${G}(dyRCorner) + ${G}(wR)) / ${G}(uniforms.strides[0]);
              let wRPerm = uniforms.filter_dims.x - 1 - wR / uniforms.dilations.x;
              if (dyR < 0.0 || dyR >= ${G}(uniforms.Dy_shape[${Q}]) || fract(dyR) > 0.0 ||
                  wRPerm < 0) {
                continue;
              }
              let idyR: u32 = u32(dyR);
              var wC: u32 = 0;
              if (uniforms.dilations.y == 1) {
                // Minimum wC >= 0 that satisfies (dyCCorner + wC) % (uniforms.strides.y) == 0
                wC = u32(((dyCCorner + i32(uniforms.strides.y) - 1) / i32(uniforms.strides.y)) * i32(uniforms.strides.y) - dyCCorner);
              }
              for (; wC < uniforms.effective_filter_dims.y; wC = wC + 1) {
                if (wC % uniforms.dilations.y != 0) {
                  continue;
                }
                let dyC = (${G}(dyCCorner) + ${G}(wC)) / ${G}(uniforms.strides.y);
                let wCPerm = uniforms.filter_dims.y - 1 - wC / uniforms.dilations.y;
                if (dyC < 0.0 || dyC >= ${G}(uniforms.Dy_shape[${M}]) ||
                    fract(dyC) > 0.0 || wCPerm < 0) {
                  continue;
                }
                let idyC: u32 = u32(dyC);
                var inputChannel = groupId * uniforms.input_channels_per_group;
                ${c?`
                var x_offset = ${X.indicesToOffset(`${X.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${h};
                var w_offset = ${F.indicesToOffset(`${F.type.indices}(wRPerm, wCPerm, inputChannel, wOutChannel)`)} / ${w};
                  `:""}
                for (var d2: u32 = 0; d2 < uniforms.input_channels_per_group_int; d2 = d2 + ${c?4:h}) {
                  ${ge()}
                  inputChannel = inputChannel + ${c?4:h};
                }
                ${P()}
                wC = wC + uniforms.strides.y - 1;
              }
              wR = wR + uniforms.strides[0] - 1;
            }
            let value = dotProd${i?` + bias[d1 / ${_}]`:""};
            ${L.setByOffset("global_idx","value")};
          `;return`
    ${D.registerUniforms(H).declareVariables(...le,L)}
      ${D.mainStart()}
      ${D.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")};
    ${U}}`};return{name:"ConvTranspose2D",shaderCache:{hint:`${t.cacheKey};${h}${w}${_}${c}${y}`,inputDependencies:b},getRunData:()=>({dispatchGroup:{x:$[0],y:$[1],z:$[2]},outputs:[{dims:r?r(n):n,dataType:e[0].dataType}],programUniforms:x}),getShaderSource:N}}}),ml,gl,yl,mn,_l,wl,gn,bl,$l,Mm=q(()=>{Om(),Et(),ut(),ml=(e,t,r,i,n,a)=>(e-1)*t+r+(i-1)*n+1-a,gl=(e,t,r,i,n)=>{let a=Math.floor(e/2);t==="SAME_UPPER"?(r[i]=a,r[n]=e-a):t==="SAME_LOWER"&&(r[i]=e-a,r[n]=a)},yl=(e,t,r,i,n,a,s,u,l,d)=>{let h=e.length-2,c=d.length===0;l.length<h&&l.push(...Array(h-l.length).fill(0));let m=e[0],y=t[u?3:1]*n;for(let _=0,w=e.length-h-(u?1:0);_<h;++_,++w){let T=e[w],$=c?T*s[_]:d[_],b=ml(T,s[_],a[_],t[w],r[_],$);gl(b,i,a,_,_+h),c&&d.push(s[_]*(T-1)+l[_]+(t[w]-1)*r[_]+1-a[_]-a[_+h])}d.splice(0,0,m),d.splice(u?3:1,0,y)},mn=(e,t)=>{let r=e.kernelShape.slice();if(e.kernelShape.length===0||e.kernelShape.reduce((c,m)=>c*m,1)===0){r.length=0;for(let c=2;c<t[1].dims.length;++c)r.push(t[1].dims[c])}let i=e.format==="NHWC";r.splice(0,0,t[1].dims[0]),r.splice(i?3:1,0,t[1].dims[1]);let n=e.pads.slice(),a=e.outputShape.slice(),s=e.outputPadding.slice(),u=t[0].dims,l=e.dilations.slice();if(l.reduce((c,m)=>c+m,0)===0){let c=t[0].dims.length-2;l=new Array(c).fill(1)}let d=e.strides.slice();if(d.reduce((c,m)=>c+m,0)===0){let c=t[0].dims.length-2;d=new Array(c).fill(1)}yl(u,r,l,e.autoPad,e.group,n,d,i,s,a);let h=Object.assign({},e);return Object.assign(h,{kernelShape:r,pads:n,outputPadding:s,outputShape:a,dilations:l,strides:d}),h},_l=e=>{let t=tn(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][typeof e.autoPad>"u"?0:e.autoPad],n=e.dilations,a=e.group??1,s=e.kernelShape,u=e.pads,l=e.strides,d=e.wIsConst(),h=e.outputPadding,c=e.outputShape;return{autoPad:i,format:r,dilations:n,group:a,kernelShape:s,outputPadding:h,outputShape:c,pads:u,strides:l,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},wl=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length!==4&&e[0].dims.length!==3)throw new Error("currently only support 2-dimensional conv");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[0];if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");let n=e[1].dims[1]*t.group;if(e.length===3&&(e[2].dims.length!==1||e[2].dims[0]!==n))throw new Error("invalid bias");let a=e[0].dims.length-2;if(t.dilations.reduce((s,u)=>s+u,0)>0&&t.dilations.length!==a)throw new Error(`dilations should be ${a}D`);if(t.strides.reduce((s,u)=>s+u,0)>0&&t.strides.length!==a)throw new Error(`strides should be ${a}D`);if(t.pads.reduce((s,u)=>s+u,0)>0&&t.pads.length!==a*2)throw new Error(`pads should be ${a*2}D`);if(t.outputPadding.length!==a&&t.outputPadding.length!==0)throw new Error(`output_padding should be ${a}D`);if(t.kernelShape.reduce((s,u)=>s+u,0)>0&&t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape");if(t.outputShape.length!==0&&t.outputShape.length!==e[0].dims.length-2)throw new Error("invalid output shape")},gn=(e,t,r,i)=>{let n=e.kernelCustomData.wT??e.compute(Re(t[1],[2,3,0,1]),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=n);let a=[t[0],n];t.length===3&&a.push(t[2]),e.compute(fl(a,r,i),{inputs:a})},bl=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let n=t.kernelShape;(n.length===0||n[0]===0)&&(n=[e.inputs[1].dims[2]]);let a=t.dilations;(a.length===0||a[0]===0)&&(a=[1]);let s=t.strides;(s.length===0||s[0]===0)&&(s=[1]);let u=t.pads;u.length===0&&(u=[0,0]),u=[0,u[0],0,u[1]],s=[1].concat(s),a=[1].concat(a),n=[1].concat(n);let l=t.outputPadding;l=[0].concat(l);let d=mn({...t,pads:u,strides:s,dilations:a,kernelShape:n,outputPadding:l},i);gn(e,i,d,h=>r?[h[0],h[2],h[3]]:[h[0],h[1],h[3]])},$l=(e,t)=>{if(wl(e.inputs,t),e.inputs[0].dims.length===3)bl(e,t);else{let r=mn(t,e.inputs);gn(e,e.inputs,r)}}}),vl,xl,Tl,Bm=q(()=>{te(),re(),xe(),ne(),vl=(e,t,r,i)=>{let n=O.size(t),a=t.length,s=R("input",e,a),u=K("output",e,a),l=r.dataType===6?r.getInt32Array()[0]:Number(r.getBigInt64Array()[0]),d=O.normalizeAxis(l,a),h=c=>{let m=` i32(${s.indicesGet("inputIndices","uniforms.axis")}) `,y=Z("uniforms.input_shape","uniforms.axis",a),_=i.reverse?m+(i.exclusive?" + 1":""):"0",w=i.reverse?y:m+(i.exclusive?"":" + 1");return`
                ${c.registerUniform("outputSize","u32").registerUniform("axis","u32").declareVariables(s,u)}
                ${c.mainStart()}
                  ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
                  var inputIndices = ${u.offsetToIndices("global_idx")};
                  var sum = ${u.type.value}(0);
                  let first : i32 = ${_};
                  let last : i32 = ${w};
                  for (var i : i32 = first; i < last; i++) {
                    ${s.indicesSet("inputIndices","uniforms.axis","u32(i)")};
                    sum = sum + ${s.getByIndices("inputIndices")};
                  }
                  ${u.setByOffset("global_idx","sum")};
                }`};return{name:"CumSum",shaderCache:{hint:i.cacheKey,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:t,dataType:e}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:[{type:12,data:n},{type:12,data:d},...Y(t,t)]}),getShaderSource:h}},xl=(e,t)=>{let r=e.inputs[0].dims,i=e.inputs[0].dataType,n=e.inputs[1];e.compute(vl(i,r,n,t),{inputs:[0]})},Tl=e=>{let t=e.exclusive===1,r=e.reverse===1;return he({exclusive:t,reverse:r})}}),Sl,kl,Il,El,zl,Rm=q(()=>{te(),re(),xe(),ne(),Sl=e=>{if(!e||e.length!==1)throw new Error("DepthToSpace requires 1 input.");if(e[0].dims.length!==4)throw new Error("DepthToSpace requires 4D input.")},kl=(e,t,r,i)=>{let n=[];n.push(`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`);for(let a=0;a<t;++a)n.push(r.indicesSet("a",e[a],`i[${a}]`));return n.push("return a;}"),n.join(`
`)},Il=(e,t)=>{let r,i,n,a,s,u,l=t.format==="NHWC",d=t.blocksize,h=t.mode==="DCR";l?([r,i,n,a]=e.dims,s=h?[r,i,n,d,d,a/d**2]:[r,i,n,a/d**2,d,d],u=h?[0,1,3,2,4,5]:[0,1,4,2,5,3]):([r,i,n,a]=[e.dims[0],e.dims[2],e.dims[3],e.dims[1]],s=h?[r,d,d,a/d**2,i,n]:[r,a/d**2,d,d,i,n],u=h?[0,3,4,1,5,2]:[0,1,4,2,5,3]);let c=e.reshape(s),m=c.dims.length,y=e.dataType,_=R("a",y,m),w=K("output",y,m),T=$=>`
  ${$.registerUniform("output_size","u32").declareVariables(_,w)}

  ${kl(u,m,_,w)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${w.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${w.setByOffset("global_idx",_.getByIndices("aIndices"))}
  }`;return{name:"DepthToSpace",shaderCache:{hint:`${e.dims};${t.blocksize};${t.mode}`,inputDependencies:["rank"]},getRunData:$=>{let b=l?[r,i*d,n*d,a/d**2]:[r,a/d**2,i*d,n*d],I=O.size(b),k=c.dims,E=O.sortBasedOnPerm(k,u);return{outputs:[{dims:b,dataType:$[0].dataType}],dispatchGroup:{x:Math.ceil(I/64)},programUniforms:[{type:12,data:I},...Y(k,E)]}},getShaderSource:T}},El=(e,t)=>{Sl(e.inputs),e.compute(Il(e.inputs[0],t))},zl=e=>he({blocksize:e.blocksize,mode:e.mode,format:e.format})}),Ur,or,yn,Cl,Al,Ol,Ml,_n,Bl,Rl,Nl,Nm=q(()=>{te(),re(),xe(),ne(),Ur="[a-zA-Z]|\\.\\.\\.",or="("+Ur+")+",yn="^"+or+"$",Cl="("+or+",)*"+or,Al="^"+Cl+"$",Ol=class{constructor(e=-1){this.symbolToIndices=new Map,this.inputIndex=e}addSymbol(e,t){let r=this.symbolToIndices.get(e);r===void 0?r=[t]:r.push(t),this.symbolToIndices.set(e,r)}},Ml=class{constructor(e,t){var n;this.equation=t,this.hasEllipsis=!1,this.symbolToInfo=new Map,this.lhs=new Array,this.outputDims=[];let[r,i]=t.includes("->")?t.split("->",2):[t,""];if(!r.match(RegExp(Al)))throw new Error("Invalid LHS term");if(r.split(",").forEach((a,s)=>{let u=e[s].dims.slice();if(!a.match(RegExp(yn)))throw new Error("Invalid LHS term");let l=this.processTerm(a,!0,u,s);this.lhs.push(l)}),i==="")i+=[...this.symbolToInfo.entries()].filter(([a,s])=>s.count===1||a==="...").map(([a])=>a).join("");else if(!i.match(RegExp(or)))throw new Error("Invalid RHS");(n=i.match(RegExp(Ur,"g")))==null||n.forEach(a=>{if(a==="...")this.outputDims=this.outputDims.concat(this.ellipsisDims);else{let s=this.symbolToInfo.get(a);if(s===void 0)throw new Error("Invalid RHS symbol");this.outputDims.push(s.dimValue)}}),this.rhs=this.processTerm(i,!1,this.outputDims)}addSymbol(e,t,r){let i=this.symbolToInfo.get(e);if(i!==void 0){if(i.dimValue!==t&&i.count!==1)throw new Error("Dimension mismatch");i.count++,i.inputIndices.push(r)}else i={count:1,dimValue:t,inputIndices:[r]};this.symbolToInfo.set(e,i)}processTerm(e,t,r,i=-1){let n=r.length,a=!1,s=[],u=0;if(!e.match(RegExp(yn))&&!t&&e!=="")throw new Error("Invalid LHS term");let l=e.match(RegExp(Ur,"g")),d=new Ol(i);return l==null||l.forEach((h,c)=>{if(h==="..."){if(a)throw new Error("Only one ellipsis is allowed per input term");a=!0;let m=n-l.length+1;if(m<0)throw new Error("Ellipsis out of bounds");if(s=r.slice(u,u+m),this.hasEllipsis){if(this.ellipsisDims.length!==s.length||this.ellipsisDims.toString()!==s.toString())throw new Error("Ellipsis dimensions mismatch")}else if(t)this.hasEllipsis=!0,this.ellipsisDims=s;else throw new Error("Ellipsis must be specified in the LHS");for(let y=0;y<s.length;y++){let _=String.fromCharCode(48+y);d.addSymbol(_,c+y),this.addSymbol(_,r[u++],i)}}else d.addSymbol(h,c+(this.hasEllipsis?this.ellipsisDims.length-1:0)),this.addSymbol(h,r[u++],i)}),d}},_n=e=>e+"_max",Bl=(e,t,r,i)=>{let n=e.map(d=>d.length).map((d,h)=>R(`input${h}`,t,d)),a=O.size(i),s=K("output",t,i.length),u=[...r.symbolToInfo.keys()].filter(d=>!r.rhs.symbolToIndices.has(d)),l=d=>{let h=[],c="var prod = 1.0;",m="var sum = 0.0;",y="sum += prod;",_=[],w=[],T=[],$=[],b=r.symbolToInfo.size===r.rhs.symbolToIndices.size;r.symbolToInfo.forEach((k,E)=>{var C;if(r.rhs.symbolToIndices.has(E)){let A=(C=r.rhs.symbolToIndices.get(E))==null?void 0:C[0];A!==void 0&&r.lhs.forEach((x,N)=>{if(k.inputIndices.includes(N)){let D=x.symbolToIndices.get(E);if(D===void 0)throw new Error("Invalid symbol error");D.forEach(H=>{h.push(`${n[N].indicesSet(`input${N}Indices`,H,s.indicesGet("outputIndices",A))}`)})}})}else r.lhs.forEach((A,x)=>{if(k.inputIndices.includes(x)){let N=A.symbolToIndices.get(E);if(N===void 0)throw new Error("Invalid symbol error");N.forEach(D=>{_.push(`${n[x].indicesSet(`input${x}Indices`,D,`${E}`)}`)}),$.push(`prod *= ${n[x].getByIndices(`input${x}Indices`)};`)}}),w.push(`for(var ${E}: u32 = 0; ${E} < uniforms.${_n(E)}; ${E}++) {`),T.push("}")});let I=b?[...h,`let sum = ${n.map((k,E)=>k.getByIndices(`input${E}Indices`)).join(" * ")};`]:[...h,m,...w,..._,c,...$,y,...T];return`
            ${d.registerUniforms(u.map(k=>({name:`${_n(k)}`,type:"u32"}))).registerUniform("outputSize","u32").declareVariables(...n,s)}

            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
            var outputIndices = ${s.offsetToIndices("global_idx")};
            ${n.map((k,E)=>`var input${E}Indices: ${n[E].type.indices};`).join(`
`)}
            ${I.join(`
`)};
            ${s.setByOffset("global_idx","sum")};
          }`};return{name:"Einsum",shaderCache:{hint:r.equation,inputDependencies:e.map(()=>"rank")},getRunData:()=>{let d=u.filter(c=>r.symbolToInfo.has(c)).map(c=>{var m;return{type:12,data:((m=r.symbolToInfo.get(c))==null?void 0:m.dimValue)||0}});d.push({type:12,data:a});let h=e.map((c,m)=>[...Y(c)]).reduce((c,m)=>c.concat(m),d);return h.push(...Y(i)),{outputs:[{dims:i,dataType:t}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:h}},getShaderSource:l}},Rl=(e,t)=>{let r=new Ml(e.inputs,t.equation),i=r.outputDims,n=e.inputs.map((a,s)=>a.dims);e.compute(Bl(n,e.inputs[0].dataType,r,i))},Nl=e=>{let t=e.equation.replace(/\s+/g,"");return he({equation:t})}}),Dl,wn,Pl,Ul,ql,Dm=q(()=>{te(),re(),ne(),Dl=e=>{if(!e||e.length!==2)throw new Error("Expand requires 2 input.");let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=r.length<t.length?0:r.length-t.length,n=t.length<r.length?0:t.length-r.length;for(;i<r.length&&n<t.length;++i,++n)if(r[i]!==t[n]&&r[i]!==1&&t[n]!==1)throw new Error("Expand requires shape to be broadcastable to input")},wn=(e,t)=>{let r=e.length-t.length,i=[];for(let n=0;n<r;++n)i.push(e[n]);for(let n=0;n<t.length;++n)i.push(t[n]===1?e[n+r]:t[n]);return i},Pl=(e,t)=>e.length>t.length?wn(e,t):wn(t,e),Ul=e=>{let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=Pl(t,r),n=e[0].dataType,a=n===9||O.size(t)===1,s=n===9||t.length>0&&t[t.length-1]%4===0?4:1,u=a||i.length>0&&i[i.length-1]%4===0?4:1,l=Math.ceil(O.size(i)/u),d=c=>{let m=R("input",n,t.length,s),y=K("output",n,i.length,u),_;if(n===9){let w=(T,$,b="")=>`
          let outputIndices${$} = ${y.offsetToIndices(`outputOffset + ${$}u`)};
          let offset${$} = ${m.broadcastedIndicesToOffset(`outputIndices${$}`,y)};
          let index${$} = offset${$} / 4u;
          let component${$} = offset${$} % 4u;
          ${T}[${$}] = ${b}(${m.getByOffset(`index${$}`)}[component${$}]);
        `;_=`
        let outputOffset = global_idx * ${u};
        var data = vec4<u32>(0);
        ${w("data",0,"u32")}
        ${w("data",1,"u32")}
        ${w("data",2,"u32")}
        ${w("data",3,"u32")}
        ${y.setByOffset("global_idx","data")}
      }`}else _=`
        let outputIndices = ${y.offsetToIndices(`global_idx * ${u}`)};
        let inputOffset = ${m.broadcastedIndicesToOffset("outputIndices",y)};
        let data = ${y.type.value}(${m.getByOffset(`inputOffset / ${s}`)});
        ${y.setByOffset("global_idx","data")}
      }`;return`
    ${c.registerUniform("vec_size","u32").declareVariables(m,y)}
    ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
    ${_}`},h=[{type:12,data:l},...Y(t,i)];return{name:"Expand",shaderCache:{hint:`${i.length};${s}${u}`,inputDependencies:["rank"]},getShaderSource:d,getRunData:()=>({outputs:[{dims:i,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:h})}},ql=e=>{Dl(e.inputs),e.compute(Ul(e.inputs),{inputs:[0]})}}),Ll,Wl,Pm=q(()=>{te(),re(),ne(),en(),Ll=e=>{let t=e[0].dataType,r=O.size(e[0].dims),i=O.size(e[1].dims),n=i%4===0,a=s=>{let u=R("x",t,[1],4),l=R("bias",t,[1],4),d=K("y",t,[1],4),h=[{name:"output_vec_size",type:"u32"},{name:"bias_size",type:"u32"}],c=y=>`
      let bias${y}_offset: u32 = (global_idx * 4 + ${y}) % uniforms.bias_size;
      let bias${y} = ${l.getByOffset(`bias${y}_offset / 4`)}[bias${y}_offset % 4];`,m=n?`
      let bias = ${l.getByOffset("global_idx % (uniforms.bias_size / 4)")};`:`${c(0)}${c(1)}${c(2)}${c(3)}
      let bias = ${u.type.value}(bias0, bias1, bias2, bias3);`;return`${s.registerUniforms(h).declareVariables(u,l,d)}

    ${Xi(ze(t))}

    ${s.mainStart(Wt)}
      ${s.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_vec_size")}

      let x = ${u.getByOffset("global_idx")};
      ${m}
      let x_in = x + bias;
      ${d.setByOffset("global_idx",Ji("x_in"))}
    }`};return{name:"FastGeluWithBias",shaderCache:{hint:`${n}`,inputDependencies:["type","type"]},getShaderSource:a,getRunData:s=>({outputs:[{dims:s[0].dims,dataType:s[0].dataType}],programUniforms:[{type:12,data:Math.ceil(r/4)},{type:12,data:i}],dispatchGroup:{x:Math.ceil(r/Wt/4)}})}},Wl=e=>{e.inputs.length<2||O.size(e.inputs[1].dims)===0?vu(e):e.compute(Ll(e.inputs))}}),Vl,Gl,Hl,Fl,Um=q(()=>{te(),re(),xe(),ne(),Vl=e=>{if(!e||e.length!==2)throw new Error("Gather requires 2 inputs.")},Gl=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r.length,a=O.normalizeAxis(t.axis,n),s=r.slice(0);s.splice(a,1,...i);let u=r[a],l=e[0].dataType===9?4:1,d=Math.ceil(O.size(s)/l),h=[{type:12,data:d},{type:6,data:u},{type:12,data:a},...Y(e[0].dims,e[1].dims,s)],c=m=>{let y=R("data",e[0].dataType,e[0].dims.length,l),_=R("inputIndices",e[1].dataType,e[1].dims.length),w=K("output",e[0].dataType,s.length,l),T=b=>{let I=i.length,k=`var indicesIndices${b}  = ${_.type.indices}(0);`;for(let E=0;E<I;E++)k+=`${I>1?`indicesIndices${b}[${E}]`:`indicesIndices${b}`} = ${s.length>1?`outputIndices${b}[uniforms.axis + ${E}]`:`outputIndices${b}`};`;k+=`
          var idx${b} = ${_.getByIndices(`indicesIndices${b}`)};
          if (idx${b} < 0) {
            idx${b} = idx${b} + uniforms.axisDimLimit;
          }
          var dataIndices${b} : ${y.type.indices};
        `;for(let E=0,C=0;E<n;E++)E===a?(k+=`${n>1?`dataIndices${b}[${E}]`:`dataIndices${b}`} = u32(idx${b});`,C+=I):(k+=`${n>1?`dataIndices${b}[${E}]`:`dataIndices${b}`} = ${s.length>1?`outputIndices${b}[${C}]`:`outputIndices${b}`};`,C++);return k},$;if(e[0].dataType===9){let b=(I,k,E="")=>`
          let outputIndices${k} = ${w.offsetToIndices(`outputOffset + ${k}u`)};
          ${T(k)};
          let offset${k} = ${y.indicesToOffset(`dataIndices${k}`)};
          let index${k} = offset${k} / 4u;
          let component${k} = offset${k} % 4u;
          ${I}[${k}] = ${E}(${y.getByOffset(`index${k}`)}[component${k}]);
        `;$=`
        let outputOffset = global_idx * ${l};
        var value = vec4<u32>(0);
        ${b("value",0,"u32")}
        ${b("value",1,"u32")}
        ${b("value",2,"u32")}
        ${b("value",3,"u32")}
        ${w.setByOffset("global_idx","value")}
      `}else $=`
      let outputIndices = ${w.offsetToIndices("global_idx")};
      ${T("")};
      let value = ${y.getByIndices("dataIndices")};
      ${w.setByOffset("global_idx","value")};
      `;return`
      ${m.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(y,_,w)}
      ${m.mainStart()}
        ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        ${$}
      }`};return{name:"Gather",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:s,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:h}),getShaderSource:c}},Hl=e=>he({axis:e.axis}),Fl=(e,t)=>{let r=e.inputs;Vl(r),e.compute(Gl(e.inputs,t))}}),jl,Kl,Ql,qm=q(()=>{te(),re(),ne(),jl=(e,t,r,i,n,a,s,u,l)=>{let d=[{type:12,data:a},{type:12,data:i},{type:12,data:n},{type:12,data:r},{type:12,data:s},{type:12,data:u},{type:12,data:l}],h=[a];d.push(...Y(t.dims,h));let c=m=>{let y=R("indices_data",t.dataType,t.dims.length),_=K("input_slice_offsets_data",12,1,1),w=[y,_],T=[{name:"output_size",type:"u32"},{name:"batch_dims",type:"u32"},{name:"input_dims",type:"u32",length:n.length},{name:"sizes_from_slice_dims_data",type:"u32",length:r.length},{name:"num_slices_per_batch",type:"u32"},{name:"input_batch_stride",type:"u32"},{name:"num_slice_dims",type:"u32"}];return`
  ${m.registerUniforms(T).declareVariables(...w)}
  ${m.mainStart()}
    ${m.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let batch_idx = global_idx / uniforms.num_slices_per_batch;
    let base_offset = batch_idx * uniforms.input_batch_stride;

    let slice_indices_base_offset = global_idx * uniforms.num_slice_dims;
    var relative_slice_offset = 0;
    for (var dim_idx = 0u; dim_idx < uniforms.num_slice_dims; dim_idx ++) {
      var index = i32(indices_data[dim_idx + slice_indices_base_offset].x);
      let input_dim_idx = uniforms.batch_dims + dim_idx;
      if (index < 0) {
        ${n.length===1?"index += i32(uniforms.input_dims);":"index += i32(uniforms.input_dims[input_dim_idx]);"}
      }
      ${r.length===1?"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data);":"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data[dim_idx]);"}
    }

    input_slice_offsets_data[global_idx] =  base_offset + u32(relative_slice_offset);
  }`};return e.compute({name:"computeSliceOffsets",shaderCache:{hint:`${n.length}_${r.length}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:h,dataType:e.inputs[1].dataType}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:d}),getShaderSource:c},{inputs:[t],outputs:[-1]})[0]},Kl=(e,t)=>{let r=e.inputs,i=r[0].dims,n=r[0].dataType,a=r[1].dims,s=a[a.length-1],u=O.sizeToDimension(a,a.length-1),l=O.sizeFromDimension(i,t.batchDims+s),d=O.sizeToDimension(i,t.batchDims),h=O.sizeFromDimension(i,t.batchDims),c=u/d,m=new Array(s),y=l;for(let k=0;k<s;++k)m[s-1-k]=y,y*=i[t.batchDims+s-1-k];let _=jl(e,r[1],m,t.batchDims,i,u,c,h,s),w=t.batchDims+s;if(w>i.length)throw new Error("last dimension of indices must not be larger than rank of input tensor");let T=a.slice(0,-1).concat(i.slice(w)),$=O.size(T),b=[{type:12,data:$},{type:12,data:l},...Y(r[0].dims,_.dims,T)],I=k=>{let E=R("data",r[0].dataType,r[0].dims.length),C=R("slice_offsets",12,_.dims.length),A=K("output",r[0].dataType,T.length);return`
          ${k.registerUniform("output_size","u32").registerUniform("slice_size","u32").declareVariables(E,C,A)}
            ${k.mainStart()}
            ${k.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let slice_offset = slice_offsets[global_idx / uniforms.slice_size];
          output[global_idx] = data[u32(slice_offset) + global_idx % uniforms.slice_size];
        }`};e.compute({name:"GatherND",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:T,dataType:n}],dispatchGroup:{x:Math.ceil($/64)},programUniforms:b}),getShaderSource:I},{inputs:[r[0],_]})},Ql=e=>({batchDims:e.batch_dims,cacheKey:""})}),Zl,Yl,Xl,Jl,Lm=q(()=>{te(),re(),xe(),ne(),Zl=(e,t)=>{if(e.length<3||e.length>4)throw new Error("GatherBlockQuantized requires 3 or 4 inputs.");let r=O.normalizeAxis(t.quantizeAxis,e[0].dims.length),i=t.blockSize,n=e[0],a=e[2],s=e.length===4?e[3]:void 0;if(a.dims.length!==n.dims.length||!n.dims.map((u,l)=>l===r?Math.ceil(u/i)===a.dims[l]:u===a.dims[l]).reduce((u,l)=>u&&l,!0))throw new Error("Scales must have the same rank as the input tensor and the dims should match except on gatherAxis.");if(s){if(s.dataType!==n.dataType)throw new Error("Zero point must have the same data type as the input tensor.");if(s.dims.length!==a.dims.length||!s.dims.map((u,l)=>u===a.dims[l]).reduce((u,l)=>u&&l,!0))throw new Error("Zero point must have the same rank as the input tensor and the dims should match except on quantizeAxis.")}},Yl=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r.length,a=O.normalizeAxis(t.gatherAxis,n),s=O.normalizeAxis(t.quantizeAxis,n),u=r.slice(0);u.splice(a,1,...i);let l=O.size(u),d=e[2].dataType,h=e[0].dataType===22,c=[{type:12,data:l},{type:12,data:s},{type:12,data:a},{type:12,data:t.blockSize},...Y(...e.map((y,_)=>y.dims),u)],m=y=>{let _=R("data",e[0].dataType,e[0].dims.length),w=R("inputIndices",e[1].dataType,e[1].dims.length),T=R("scales",e[2].dataType,e[2].dims.length),$=e.length>3?R("zeroPoint",e[3].dataType,e[3].dims.length):void 0,b=K("output",d,u.length),I=[_,w,T];$&&I.push($);let k=[{name:"output_size",type:"u32"},{name:"quantize_axis",type:"u32"},{name:"gather_axis",type:"u32"},{name:"block_size",type:"u32"}];return`
        ${y.registerUniforms(k).declareVariables(...I,b)}
        ${y.mainStart()}
        let output_indices = ${b.offsetToIndices("global_idx")};
        var indices_indices = ${w.type.indices}(0);
        ${i.length>1?`
          for (var i: u32 = 0; i < ${i.length}; i++) {
            let index = ${b.indicesGet("output_indices","uniforms.gather_axis + i")};
            ${w.indicesSet("indices_indices","i","index")};
          }`:`indices_indices = ${b.indicesGet("output_indices","uniforms.gather_axis")};`};
        var data_indices = ${_.type.indices}(0);
        for (var i: u32 = 0; i < uniforms.gather_axis; i++) {
          let index = ${b.indicesGet("output_indices","i")};
          ${_.indicesSet("data_indices","i","index")};
        }
        var index_from_indices = ${w.getByIndices("indices_indices")};
        if (index_from_indices < 0) {
          index_from_indices += ${r[a]};
        }
        ${_.indicesSet("data_indices","uniforms.gather_axis","u32(index_from_indices)")};
        for (var i = uniforms.gather_axis + 1; i < ${u.length}; i++) {
          let index = ${b.indicesGet("output_indices",`i + ${i.length} - 1`)};
          ${_.indicesSet("data_indices","i","index")};
        }
        let data_offset = ${_.indicesToOffset("data_indices")};
        let data_index = data_offset % 8;
        // Convert 4-bit packed data to 8-bit packed data.
        let packed_4bit_quantized_data = ${_.getByOffset("data_offset / 8")};
        let packed_8bit_quantized_data = (packed_4bit_quantized_data >> (4 * (data_index % 2))) & 0x0f0f0f0f;
        let quantized_data_vec = ${h?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_quantized_data));
        let quantized_data = quantized_data_vec[data_index / 2];
        var scale_indices = data_indices;
        let quantize_axis_index = ${T.indicesGet("data_indices","uniforms.quantize_axis")} / uniforms.block_size;
        ${T.indicesSet("scale_indices","uniforms.quantize_axis","quantize_axis_index")};
        var scale = ${T.getByIndices("scale_indices")};
        ${$?`
              let zero_point_indices = scale_indices;
              let zero_point_offset = ${$.indicesToOffset("zero_point_indices")};
              let zero_point_index = zero_point_offset % 8;
              let packed_4bit_zero_points = ${$.getByOffset("zero_point_offset / 8")};
              let packed_8bit_zero_points = (packed_4bit_zero_points >> (4 * (zero_point_index % 2))) & 0x0f0f0f0f;
              let zero_point_vec = ${h?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_zero_points));
              let zero_point = zero_point_vec[zero_point_index / 2];`:"var zero_point = 0"};
        let dequantized_data = ${ze(d)}(quantized_data - zero_point) * scale;
        ${b.setByOffset("global_idx","dequantized_data")};
    }`};return{name:"GatherBlockQuantized",shaderCache:{hint:`${t.cacheKey};${e.filter((y,_)=>_!==1).map(y=>y.dims.join("_")).join(";")}`,inputDependencies:Array.from({length:e.length},(y,_)=>"rank")},getRunData:()=>({outputs:[{dims:u,dataType:d}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:c}),getShaderSource:m}},Xl=(e,t)=>{let r=e.inputs;Zl(r,t),e.compute(Yl(e.inputs,t))},Jl=e=>he({blockSize:e.blockSize,gatherAxis:e.gatherAxis,quantizeAxis:e.quantizeAxis})}),ed,td,rd,id,Wm=q(()=>{te(),re(),xe(),ne(),ed=e=>{if(!e||e.length!==2)throw new Error("GatherElements requires 2 inputs.");if(e[0].dims.length<1)throw new Error("GatherElements requires that the data input be rank >= 1.");if(e[0].dims.length!==e[1].dims.length)throw new Error(`GatherElements requires that the data input and
                     indices input tensors be of same rank.`)},td=(e,t)=>{let r=e[0].dims,i=e[0].dataType,n=r.length,a=e[1].dims,s=e[1].dataType,u=O.normalizeAxis(t.axis,n),l=r[u],d=a.slice(0),h=O.size(d),c=R("input",i,n),m=R("indicesInput",s,a.length),y=K("output",i,d.length),_=[{type:12,data:h},{type:6,data:l},{type:12,data:u}];return _.push(...Y(r,a,d)),{name:"GatherElements",shaderCache:{inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:d,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:_}),getShaderSource:w=>`
      ${w.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(c,m,y)}
      ${w.mainStart()}
      ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

      let outputIndices = ${y.offsetToIndices("global_idx")};

      var idx = ${m.getByOffset("global_idx")};
      if (idx < 0) {
        idx = idx + uniforms.axisDimLimit;
      }
      var inputIndices = ${c.type.indices}(outputIndices);
      ${c.indicesSet("inputIndices","uniforms.axis","u32(idx)")};
      let value = ${c.getByIndices("inputIndices")};

      ${y.setByOffset("global_idx","value")};
  }`}},rd=e=>he({axis:e.axis}),id=(e,t)=>{let r=e.inputs;ed(r),e.compute(td(e.inputs,t))}}),nd,ad,sd,od,Vm=q(()=>{te(),re(),ne(),nd=e=>{if(!e)throw new Error("Input is missing");if(e.length<2||e.length>3)throw new Error("Invaid input number.");if(e.length===3&&e[2].dims.length>2)throw new Error("Invalid input shape of C");if(e[0].dataType!==e[1].dataType||e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("Input types are mismatched")},ad=(e,t)=>{let r=e[0].dims.slice(),i=e[1].dims.slice(),[n,a,s]=ms.getShapeOfGemmResult(r,t.transA,i,t.transB,e.length===3?e[2].dims:void 0),u=[n,a];if(!u)throw new Error("Can't use gemm on the given tensors");let l=16,d=Math.ceil(a/l),h=Math.ceil(n/l),c=!0,m=O.size(u),y=[{type:12,data:c?d:m},{type:12,data:n},{type:12,data:a},{type:12,data:s},{type:1,data:t.alpha},{type:1,data:t.beta}],_=["type","type"];e.length===3&&(y.push(...Y(e[2].dims)),_.push("rank")),y.push(...Y(u));let w=$=>{let b="";t.transA&&t.transB?b="value += a[k * uniforms.M + m] * b[n * uniforms.K + k];":t.transA&&!t.transB?b="value += a[k * uniforms.M + m] * b[k * uniforms.N + n];":!t.transA&&t.transB?b="value += a[m * uniforms.K + k] * b[n * uniforms.K + k];":!t.transA&&!t.transB&&(b="value += a[m * uniforms.K + k] * b[k * uniforms.N + n];");let I=t.alpha===1?"":"value *= uniforms.alpha;",k=R("a",e[0].dataType,e[0].dims),E=R("b",e[1].dataType,e[1].dims),C=k.type.value,A=null,x=[k,E];e.length===3&&(A=R("c",e[2].dataType,e[2].dims.length),x.push(A));let N=K("output",e[0].dataType,u.length);x.push(N);let D=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}];return`
  ${$.registerUniforms(D).declareVariables(...x)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let m = global_idx / uniforms.N;
    let n = global_idx % uniforms.N;

    var value = ${C}(0);
    for (var k: u32 = 0u; k < uniforms.K; k++) {
      ${b}
    }

    ${I}
    ${A!=null?`let cOffset = ${A.broadcastedIndicesToOffset("vec2(m, n)",N)}; value += ${C}(uniforms.beta) * ${A.getByOffset("cOffset")};`:""}
    output[global_idx] = value;
  }`},T=$=>{let b=R("a",e[0].dataType,e[0].dims),I=R("b",e[1].dataType,e[1].dims),k=null,E=[b,I];e.length===3&&(k=R("c",e[2].dataType,e[2].dims.length),E.push(k));let C=K("output",e[0].dataType,u.length);E.push(C);let A=[{name:"num_tile_n",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}],x="",N="";t.transA&&t.transB?(N=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${b.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${I.type.value}(0);
      }
      `,x="value += tile_a[k][local_id.y] * tile_b[local_id.x][k];"):t.transA&&!t.transB?(N=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${b.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${I.type.value}(0);
      }
      `,x="value += tile_a[k][local_id.y] * tile_b[k][local_id.x];"):!t.transA&&t.transB?(N=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${b.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${I.type.value}(0);
      }
      `,x="value += tile_a[local_id.y][k] * tile_b[local_id.x][k];"):!t.transA&&!t.transB&&(N=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${b.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${I.type.value}(0);
      }
      `,x="value += tile_a[local_id.y][k] * tile_b[k][local_id.x];");let D=t.alpha===1?"":"value *= uniforms.alpha;";return`
  ${$.registerUniforms(A).declareVariables(...E)}
  var<workgroup> tile_a: array<array<${b.type.storage}, ${l}>, ${l}>;
  var<workgroup> tile_b: array<array<${I.type.storage}, ${l}>, ${l}>;
  ${$.mainStart([l,l,1])}
    let tile_col_start = (workgroup_index % uniforms.num_tile_n) * ${l};
    let tile_row_start = (workgroup_index / uniforms.num_tile_n) * ${l};
    let num_tiles = (uniforms.K - 1) / ${l} + 1;
    var k_start = 0u;
    var value = ${C.type.value}(0);
    for (var t: u32 = 0u; t < num_tiles; t++) {
      ${N}
      k_start = k_start + ${l};
      workgroupBarrier();

      for (var k: u32 = 0u; k < ${l}; k++) {
        ${x}
      }
      workgroupBarrier();
    }

    ${D}
    let m = tile_row_start + local_id.y;
    let n = tile_col_start + local_id.x;
    ${k!=null?`let cOffset = ${k.broadcastedIndicesToOffset("vec2(m, n)",C)}; value += ${C.type.value}(uniforms.beta) * ${k.getByOffset("cOffset")};`:""}
    if (m < uniforms.M && n < uniforms.N) {
      output[m * uniforms.N + n] = value;
    }
  }`};return c?{name:"GemmShared",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:_},getRunData:()=>({outputs:[{dims:u,dataType:e[0].dataType}],dispatchGroup:{x:d*h},programUniforms:y}),getShaderSource:T}:{name:"Gemm",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:_},getRunData:()=>({outputs:[{dims:u,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(m/64)},programUniforms:y}),getShaderSource:w}},sd=e=>{let t=e.transA,r=e.transB,i=e.alpha,n=e.beta;return{transA:t,transB:r,alpha:i,beta:n,cacheKey:`${e.transA};${e.transB};${e.alpha===1}`}},od=(e,t)=>{nd(e.inputs),e.compute(ad(e.inputs,t))}}),Qe,rt,zt,Ct,ud,ld,dd,pd,cd,hd,fd,md,gd,yd,Gm=q(()=>{te(),re(),xe(),ne(),[Qe,rt,zt,Ct]=[0,1,2,3],ud=e=>{if(e[0].dims.length!==4)throw new Error("only 4-D tensor is supported.");if(e[0].dims.length!==e[1].dims.length)throw new Error("input dimensions must be equal to grid dimensions");if(e[0].dims.length-2!==e[1].dims[e[1].dims.length-1])throw new Error(`last dimension of grid must be equal to ${e[0].dims.length-2}`);if(e[0].dims[0]!==e[1].dims[0])throw new Error("grid batch size must match input batch size")},ld=`
  fn gs_get_cubic_coeffs(x: f32) -> vec4<f32> {
    let cubic_alpha = -0.75f;
    let x_abs = abs(x);
    var coeffs: vec4<f32>;
    coeffs[0] = (((cubic_alpha * (x_abs + 1) - 5 * cubic_alpha) * (x_abs + 1) + 8 * cubic_alpha) * (x_abs + 1) - 4 * cubic_alpha);
    coeffs[1] = (((cubic_alpha + 2) * x_abs - (cubic_alpha + 3)) * x_abs * x_abs + 1);
    coeffs[2] = (((cubic_alpha + 2) * (1 - x_abs) - (cubic_alpha + 3)) * (1 - x_abs) * (1 - x_abs) + 1);
    coeffs[3] = (((cubic_alpha * (2 - x_abs) - 5 * cubic_alpha) * (2 - x_abs) + 8 * cubic_alpha) * (2 - x_abs) - 4 * cubic_alpha);
    return coeffs;
  }
`,dd=e=>`
  fn gs_bicubic_interpolate(p: mat4x4<${e}>, x: f32, y: f32) -> ${e} {
    var v: vec4<f32>;
    var coeffs = gs_get_cubic_coeffs(x);
    for (var i = 0; i < 4; i++) {
      v[i] = coeffs[0] * p[i][0] + coeffs[1] * p[i][1] + coeffs[2] * p[i][2] + coeffs[3] * p[i][3];
    }
    coeffs = gs_get_cubic_coeffs(y);
    let pixel = ${e}(coeffs[0] * v[0] + coeffs[1] * v[1] + coeffs[2] * v[2] + coeffs[3] * v[3]);
    return pixel;
  }
`,pd=e=>`
  fn gs_denormalize(n: f32, length: i32) -> f32 {
    ${e.alignCorners===0?`
    // alignCorners: false => [-1, 1] to [-0.5, length - 0.5]
    return ((n + 1.0) * f32(length) - 1.0) / 2.0;
    `:`
    // alignCorners: true => [-1, 1] to [0, length - 1]
    return (n + 1.0) / 2.0 * (f32(length - 1));
    `}
  }
`,cd=e=>`
  ${e.paddingMode==="reflection"?`
      fn gs_reflect(x: i32, x_min: f32, x_max: f32) -> u32 {
        var dx = 0.0;
        var fx = f32(x);
        let range = x_max - x_min;
        if (fx < x_min) {
          dx = x_min - fx;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_min + r;
          } else {
            fx = x_max - r;
          }
        } else if (fx > x_max) {
          dx = fx - x_max;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_max - r;
          } else {
            fx = x_min + r;
          }
        }
        return u32(fx);
      }`:""}
`,hd=(e,t,r)=>`
  fn pixel_at_grid(r: i32, c: i32, H: i32, W: i32, batch: u32, channel: u32, border: vec4<f32>) -> ${t} {
     var pixel = ${t}(0);
     var indices = vec4<u32>(0);
     indices[${Qe}] = batch;
     indices[${rt}] = channel;`+(()=>{switch(r.paddingMode){case"zeros":return`
          if (r >= 0 && r < H && c >=0 && c < W) {
            indices[${zt}] = u32(r);
            indices[${Ct}] = u32(c);
          } else {
            return ${t}(0);
          }
        `;case"border":return`
          indices[${zt}] = u32(clamp(r, 0, H - 1));
          indices[${Ct}] = u32(clamp(c, 0, W - 1));
        `;case"reflection":return`
          indices[${zt}] = gs_reflect(r, border[1], border[3]);
          indices[${Ct}] = gs_reflect(c, border[0], border[2]);
        `;default:throw new Error(`padding mode ${r.paddingMode} is not supported`)}})()+`
    return ${e.getByIndices("indices")};
  }
`,fd=(e,t,r)=>(()=>{switch(r.mode){case"nearest":return`
          let result = pixel_at_grid(i32(round(y)), i32(round(x)), H_in, W_in, indices[${Qe}], indices[${rt}], border);
        `;case"bilinear":return`
          let x1 = i32(floor(x));
          let y1 = i32(floor(y));
          let x2 = x1 + 1;
          let y2 = y1 + 1;

          let p11 = pixel_at_grid(y1, x1, H_in, W_in, indices[${Qe}], indices[${rt}], border);
          let p12 = pixel_at_grid(y1, x2, H_in, W_in, indices[${Qe}], indices[${rt}], border);
          let p21 = pixel_at_grid(y2, x1, H_in, W_in, indices[${Qe}], indices[${rt}], border);
          let p22 = pixel_at_grid(y2, x2, H_in, W_in, indices[${Qe}], indices[${rt}], border);

          let dx2 = ${t}(f32(x2) - x);
          let dx1 = ${t}(x - f32(x1));
          let dy2 = ${t}(f32(y2) - y);
          let dy1 = ${t}(y - f32(y1));
          let result = dy2 * (dx2 * p11 + dx1 * p12) + dy1 * (dx2 * p21 + dx1 * p22);
        `;case"bicubic":return`
          let x0 = i32(floor(x)) - 1;
          let y0 = i32(floor(y)) - 1;
          var p: mat4x4<${t}>;
          for (var h = 0; h < 4; h++) {
            for (var w = 0; w < 4; w++) {
              p[h][w] = pixel_at_grid(h + y0, w + x0, H_in, W_in, indices[${Qe}], indices[${rt}], border);
            }
          }

          let dx = x - f32(x0 + 1);
          let dy = y - f32(y0 + 1);
          let result = gs_bicubic_interpolate(p, dx, dy);
        `;default:throw new Error(`mode ${r.mode} is not supported`)}})()+`${e.setByOffset("global_idx","result")}`,md=(e,t)=>{let r=R("x",e[0].dataType,e[0].dims.length),i=[e[1].dims[0],e[1].dims[1],e[1].dims[2]],n=R("grid",e[1].dataType,i.length,2),a=[e[0].dims[0],e[0].dims[1],e[1].dims[1],e[1].dims[2]];t.format==="NHWC"&&(a=[e[0].dims[0],e[1].dims[1],e[1].dims[2],e[0].dims[3]],[Qe,rt,zt,Ct]=[0,3,1,2]);let s=K("output",e[0].dataType,a.length),u=r.type.value,l=O.size(a),d=[{type:12,data:l},...Y(e[0].dims,i,a)],h=c=>`
  ${c.registerUniform("output_size","u32").declareVariables(r,n,s)}
  ${ld}
  ${dd(u)}
  ${pd(t)}
  ${cd(t)}
  ${hd(r,u,t)}

  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let H_in = i32(uniforms.x_shape[${zt}]);
      let W_in = i32(uniforms.x_shape[${Ct}]);

      ${t.alignCorners===0?`
      let x_min = -0.5;
      let x_max = f32(W_in) - 0.5;
      let y_min = -0.5;
      let y_max = f32(H_in) - 0.5;
      `:`
      let x_min = 0.0;
      let x_max = f32(W_in) - 1.0;
      let y_min = 0.0;
      let y_max = f32(H_in) - 1.0;
      `};
      let border = vec4<f32>(x_min, y_min, x_max, y_max);

      let indices = ${s.offsetToIndices("global_idx")};
      var grid_indices = vec3<u32>(indices[${Qe}], indices[${zt}], indices[${Ct}]);
      let nxy = ${n.getByIndices("grid_indices")};
      var x = gs_denormalize(f32(nxy[0]), W_in);
      var y = gs_denormalize(f32(nxy[1]), H_in);

      ${fd(s,u,t)}
  }`;return{name:"GridSample",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:["type","type"]},getRunData:c=>{let m=O.size(a);return{outputs:[{dims:a,dataType:c[0].dataType}],dispatchGroup:{x:Math.ceil(m/64)},programUniforms:d}},getShaderSource:h}},gd=(e,t)=>{ud(e.inputs),e.compute(md(e.inputs,t))},yd=e=>he({alignCorners:e.align_corners,mode:e.mode,paddingMode:e.padding_mode,format:e.format})}),Ce,_d,wd,bn,bd,ur,$d,vd=q(()=>{te(),re(),xe(),Ui(),Zi(),ne(),ut(),Ce=(e,t)=>e.length>t&&e[t].dims.length>0?e[t]:void 0,_d=(e,t)=>{let r=e[0],i=Ce(e,1),n=Ce(e,2),a=Ce(e,3),s=Ce(e,4),u=Ce(e,5),l=Ce(e,6),d=Ce(e,7);if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let h=r.dims[0],c=r.dims[1],m=r.dims.length===3?r.dims[2]:t.numHeads*r.dims[4],y=c,_=0,w=0,T=Math.floor(m/t.numHeads);if(l&&d&&O.size(l.dims)&&O.size(d.dims)){if(l.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(l.dims[0]!==h||l.dims[1]!==t.numHeads||l.dims[3]!==T)throw new Error('Input "past_key" shape (batch_size, num_heads, past_sequence_length, head_size)');if(d.dims[0]!==h||d.dims[1]!==t.numHeads||d.dims[3]!==T)throw new Error('Input "past_value" shape (batch_size, num_heads, past_sequence_length, head_size)');if(l.dims[2]!==d.dims[2])throw new Error('Input "past_key" and "past_value" shall have same dim 2 (past_sequence_length)');if(d.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');_=l.dims[2],w=l.dims[2]}else if(l&&O.size(l.dims)||d&&O.size(d.dims))throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $;if(i&&O.size(i.dims)>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(i.dims[2]!==r.dims[2])throw new Error('Input "query" and "key" shall have same dim 2 (hidden_size)');$=2,y=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==T)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(n)throw new Error('Expect "value" be none when "key" has packed kv format.');$=5,y=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==T)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');$=0,y=i.dims[2]}}else{if(r.dims.length!==5)throw new Error('Input "query" is expected to have 5 dimensions when key is empty');if(r.dims[2]!==t.numHeads||r.dims[3]!==3)throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}if(a&&O.size(a.dims)>0){if(a.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimension');if(i&&i.dims.length===5&&i.dims[3]===2)throw new Error("bias is not allowed for packed kv.")}let b=_+y,I=0;if(s&&O.size(s.dims)>0){I=8;let A=s.dims;throw A.length===1?A[0]===h?I=1:A[0]===3*h+2&&(I=3):A.length===2&&A[0]===h&&A[1]===b&&(I=5),I===8?new Error('Input "key_padding_mask" shape shall be (batch_size) or (batch_size, total_sequence_length)'):new Error("Mask not supported")}let k=!1,E=m;if(n&&O.size(n.dims)>0){if(n.dims.length!==3&&n.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==n.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(n.dims.length===3){if(y!==n.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');E=n.dims[2]}else{if(y!==n.dims[2])throw new Error('Input "key" and "value" shall have the same dim 2 (kv_sequence_length)');E=n.dims[1]*n.dims[3],k=!0}}let C=!1;if(s&&O.size(s.dims)>0)throw new Error("Key padding mask is not supported");if(u&&O.size(u.dims)>0){if(u.dims.length!==4)throw new Error('Input "attention_bias" is expected to have 4 dimensions');if(u.dims[0]!==h||u.dims[1]!==t.numHeads||u.dims[2]!==c||u.dims[3]!==b)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:h,sequenceLength:c,pastSequenceLength:_,kvSequenceLength:y,totalSequenceLength:b,maxSequenceLength:w,inputHiddenSize:0,hiddenSize:m,vHiddenSize:E,headSize:T,vHeadSize:Math.floor(E/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:I,scale:t.scale,broadcastResPosBias:C,passPastInKv:k,qkvFormat:$}},wd=e=>he({...e}),bn=he({perm:[0,2,1,3]}),bd=(e,t,r,i,n,a,s)=>{let u=[i,n,a],l=O.size(u),d=[{type:12,data:l},{type:12,data:s},{type:12,data:a}],h=c=>{let m=K("qkv_with_bias",t.dataType,u),y=R("qkv",t.dataType,u),_=R("bias",r.dataType,u),w=[{name:"output_size",type:"u32"},{name:"bias_offset",type:"u32"},{name:"hidden_size",type:"u32"}];return`
  ${c.registerUniforms(w).declareVariables(y,_,m)}
  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let bias_offset_idx = (global_idx % uniforms.hidden_size) + uniforms.bias_offset;

    qkv_with_bias[global_idx] = qkv[global_idx] + bias[bias_offset_idx];
  }`};return e.compute({name:"MultiHeadAttentionAddBias",shaderCache:{inputDependencies:["type","type"]},getRunData:()=>({outputs:[{dims:u,dataType:t.dataType,gpuDataType:0}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:d}),getShaderSource:h},{inputs:[t,r],outputs:[-1]})[0]},ur=(e,t,r,i,n,a,s,u)=>{let l=a;if(s&&O.size(s.dims)>0){if(i===1)throw new Error("AddBiasReshape is not implemented. Please export your model with packed QKV or KV");return l=bd(e,a,s,t,i,r*n,u),l=l.reshape([t,i,r,n]),r===1||i===1?l:e.compute(Re(l,bn.perm),{inputs:[l],outputs:[-1]})[0]}else return a.dims.length===3&&(l=a.reshape([t,i,r,n])),r===1||i===1?l:e.compute(Re(l,bn.perm),{inputs:[l],outputs:[-1]})[0]},$d=(e,t)=>{let r=_d(e.inputs,t),i=e.inputs[0],n=Ce(e.inputs,1),a=Ce(e.inputs,2),s=Ce(e.inputs,3),u=Ce(e.inputs,4),l=Ce(e.inputs,5),d=Ce(e.inputs,6),h=Ce(e.inputs,7);if(i.dims.length===5)throw new Error("Packed QKV is not implemented");if((n==null?void 0:n.dims.length)===5)throw new Error("Packed KV is not implemented");let c=n&&a&&n.dims.length===4&&a.dims.length===4,m=ur(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,i,s,0);if(c)return ir(e,m,n,a,u,void 0,d,h,l,r);if(!n||!a)throw new Error("key and value must be provided");let y=ur(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.headSize,n,s,r.hiddenSize),_=ur(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.vHeadSize,a,s,2*r.hiddenSize);ir(e,m,y,_,u,void 0,d,h,l,r)}}),xd,Td,Sd,kd,$n,Id,Ed,zd=q(()=>{te(),re(),xe(),ne(),xd=e=>{if(!e||e.length<1)throw new Error("too few inputs")},Td=(e,t)=>{let r=[],i=t.numOutputs;return e[1].dims[0]>0&&(e[1].getBigInt64Array().forEach(n=>r.push(Number(n))),i=r.length),he({numOutputs:i,axis:t.axis,splitSizes:r})},Sd=e=>`
fn calculateOutputIndex(index: u32) -> u32 {
    for (var i: u32 = 0u; i < ${e}u; i += 1u ) {
    if (index < ${Z("uniforms.size_in_split_axis","i",e)}) {
        return i;
    }
    }
    return ${e}u;
}`,kd=e=>{let t=e.length,r=[];for(let i=0;i<t;++i){let n=e[i].setByIndices("indices","input[global_idx]");t===1?r.push(n):i===0?r.push(`if (output_number == ${i}u) { ${n} }`):i===t-1?r.push(`else { ${n} }`):r.push(`else if (output_number == ${i}) { ${n} }`)}return`
      fn writeBufferData(output_number: u32, indices: ${e[0].type.indices}, global_idx: u32) {
        ${r.join(`
`)}
      }`},$n=(e,t)=>{let r=e[0].dims,i=O.size(r),n=e[0].dataType,a=O.normalizeAxis(t.axis,r.length),s=new Array(t.numOutputs),u=R("input",n,r.length),l=new Array(t.numOutputs),d=[],h=[],c=0,m=[{type:12,data:i}];for(let _=0;_<t.numOutputs;_++){c+=t.splitSizes[_],l[_]=c;let w=r.slice();w[a]=t.splitSizes[_],h.push(w),s[_]=K(`output${_}`,n,w.length),d.push({dims:h[_],dataType:e[0].dataType})}m.push({type:12,data:l},...Y(r,...h));let y=_=>`
  ${_.registerUniform("input_size","u32").registerUniform("size_in_split_axis","u32",l.length).declareVariables(u,...s)}
  ${Sd(l.length)}
  ${kd(s)}

  ${_.mainStart()}
    ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.input_size")}

    var indices = ${u.offsetToIndices("global_idx")};
    var index = ${u.indicesGet("indices",a)};
    let output_number = calculateOutputIndex(index);
    if (output_number != 0) {
      index -= ${Z("uniforms.size_in_split_axis","output_number - 1u",l.length)};
      ${u.indicesSet("indices",a,"index")};
    }
    writeBufferData(output_number, indices, global_idx);
  }`;return{name:"Split",shaderCache:{hint:t.cacheKey,inputDependencies:["rank"]},getShaderSource:y,getRunData:()=>({outputs:d,dispatchGroup:{x:Math.ceil(i/64)},programUniforms:m})}},Id=(e,t)=>{xd(e.inputs);let r=e.inputs.length===1?t:Td(e.inputs,t);e.compute($n(e.inputs,r),{inputs:[0]})},Ed=e=>{let t=e.axis,r=e.splitSizes,i=e.numOutputs<0?r.length:e.numOutputs;if(i!==r.length)throw new Error("numOutputs and splitSizes length must be equal");return he({axis:t,numOutputs:i,splitSizes:r})}}),Cd,qr,Ad,Od=q(()=>{te(),re(),xe(),ne(),Cd=(e,t)=>{let[r,i,n,a]=e,{numHeads:s,rotaryEmbeddingDim:u}=t;if(r.dims.length!==3&&r.dims.length!==4)throw new Error(`Input 'x' is expected to have 3 or 4 dimensions, got ${r.dims.length}`);if(!O.areEqual(i.dims,[])&&!O.areEqual(i.dims,[1])&&i.dims.length!==2)throw new Error(`Input 'position_ids' is expected to have 0, 1, or 2 dimensions, got ${i.dims.length}`);if(n.dims.length!==2)throw new Error(`Input 'cos_cache' is expected to have 2 dimensions, got ${n.dims.length}`);if(a.dims.length!==2)throw new Error(`Input 'sin_cache' is expected to have 2 dimensions, got ${a.dims.length}`);if(!O.areEqual(n.dims,a.dims))throw new Error("Inputs 'cos_cache' and 'sin_cache' are expected to have the same shape");if(u>0&&s===0)throw new Error("num_heads must be provided if rotary_embedding_dim is specified");let l=r.dims[0],d=r.dims[r.dims.length-2],h=n.dims[0],c=O.sizeFromDimension(r.dims,1)/d,m=u===0?n.dims[1]*2:c/s;if(u>m)throw new Error("rotary_embedding_dim must be less than or equal to head_size");if(i.dims.length===2){if(l!==i.dims[0])throw new Error(`Input 'position_ids' dimension 0 should be of size batch_size, got ${i.dims[0]}`);if(d!==i.dims[1])throw new Error(`Input 'position_ids' dimension 1 should be of size sequence_length, got ${i.dims[1]}`)}if(m/2!==n.dims[1]&&u/2!==n.dims[1])throw new Error(`Input 'cos_cache' dimension 1 should be same as head_size / 2 or rotary_embedding_dim / 2, got ${n.dims[1]}`);if(d>h)throw new Error("Updating cos_cache and sin_cache in RotaryEmbedding is not currently supported")},qr=(e,t)=>{let{interleaved:r,numHeads:i,rotaryEmbeddingDim:n,scale:a}=t,s=e[0].dims[0],u=O.sizeFromDimension(e[0].dims,1),l=e[0].dims[e[0].dims.length-2],d=u/l,h=e[2].dims[1],c=n===0?h*2:d/i,m=new Array(s,l,d/c,c-h),y=O.computeStrides(m),_=[{type:1,data:a},{type:12,data:m},{type:12,data:y},...e[0].dims.length===3?new Array({type:12,data:[u,d,c,1]}):[],...e[0].dims.length===4?new Array({type:12,data:[u,c,l*c,1]}):[],...Y(e[0].dims,e[1].dims,e[2].dims,e[3].dims,e[0].dims)],w=T=>{let $=R("input",e[0].dataType,e[0].dims.length),b=R("position_ids",e[1].dataType,e[1].dims.length),I=R("cos_cache",e[2].dataType,e[2].dims.length),k=R("sin_cache",e[3].dataType,e[3].dims.length),E=K("output",e[0].dataType,e[0].dims.length);return T.registerUniforms([{name:"scale",type:"f32"},{name:"global_shape",type:"u32",length:m.length},{name:"global_strides",type:"u32",length:y.length},{name:"input_output_strides",type:"u32",length:y.length}]),`
        ${T.declareVariables($,b,I,k,E)}

        ${T.mainStart(Wt)}
          let half_rotary_emb_dim = uniforms.${I.name}_shape[1];
          let bsnh = global_idx / uniforms.global_strides % uniforms.global_shape;
          let size = uniforms.global_shape[0] * uniforms.global_strides[0];
          ${T.guardAgainstOutOfBoundsWorkgroupSizes("size")}

          if (bsnh[3] < half_rotary_emb_dim) {
            let position_ids_idx =
                ${b.broadcastedIndicesToOffset("bsnh.xy",K("",b.type.tensor,2))};
            let position_id =
                u32(${b.getByOffset("position_ids_idx")}) + select(0, bsnh[1], position_ids_idx == 0);
            let i = dot(bsnh, uniforms.input_output_strides) + select(0, bsnh[3], ${r});
            let j = i + select(half_rotary_emb_dim, 1, ${r});
            let re = ${$.getByOffset("i")} * ${I.get("position_id","bsnh[3]")} -
                ${$.getByOffset("j")} * ${k.get("position_id","bsnh[3]")};
            ${E.setByOffset("i","re")}
            let im = ${$.getByOffset("i")} * ${k.get("position_id","bsnh[3]")} +
                ${$.getByOffset("j")} * ${I.get("position_id","bsnh[3]")};
            ${E.setByOffset("j","im")}
          } else {
            let k = dot(bsnh, uniforms.input_output_strides) + half_rotary_emb_dim;
            ${E.setByOffset("k",$.getByOffset("k"))}
          }
        }`};return{name:"RotaryEmbedding",shaderCache:{hint:he({interleaved:r}).cacheKey,inputDependencies:["rank","rank","rank","rank"]},getShaderSource:w,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(O.size(m)/Wt)},programUniforms:_})}},Ad=(e,t)=>{Cd(e.inputs,t),e.compute(qr(e.inputs,t))}}),Md,Bd,vn,Rd,Nd,Hm=q(()=>{xe(),te(),Zi(),vd(),zd(),ut(),Od(),ne(),Md=(e,t)=>{if(t.doRotary&&e.length<=7)throw new Error("cos_cache and sin_cache inputs are required if do_rotary is specified");let r=e[0],i=e[1],n=e[2],a=e[3],s=e[4];if(t.doRotary!==0&&e.length<=7)throw new Error("cos_cast and sin_cache are expected if do_rotary attribute is non-zero");if(t.localWindowSize!==-1)throw new Error("Local attention is not supported");if(t.softcap!==0)throw new Error("Softcap is not supported");if(t.rotaryInterleaved!==0)throw new Error("Rotary interleaved is not supported");if(t.smoothSoftmax)throw new Error("Smooth softmax is not supported");if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let u=!1,l=r.dims[0],d=r.dims[1],h=r.dims.length===3?u?r.dims[2]/3:r.dims[2]:t.numHeads*r.dims[4],c=d,m=0,y=!i||i.dims.length===0,_=Math.floor(y?h/(t.numHeads+2*t.kvNumHeads):h/t.numHeads);y&&(h=_*t.numHeads);let w=a&&a.dims.length!==0,T=s&&s.dims.length!==0;if(w&&a.dims.length===4&&a.dims[0]===l&&a.dims[1]!==t.kvNumHeads&&a.dims[2]===t.kvNumHeads&&a.dims[3]===_)throw new Error("BSNH pastKey/pastValue is not supported");if(w&&T){if(a.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(s.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');m=a.dims[2]}else if(w||T)throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $=1;if(i&&i.dims.length>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(r.dims[2]%i.dims[2]!==0)throw new Error('Dimension 2 of "query" should be a multiple of "key"');c=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==_)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(n)throw new Error('Expect "value" be none when "key" has packed kv format.');c=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==_)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');c=i.dims[2]}}else{if(r.dims.length!==3&&r.dims.length!==5)throw new Error('Input "query" is expected to have 3 or 5 dimensions when key is empty');if(r.dims.length===5&&(r.dims[2]!==t.numHeads||r.dims[3]!==3))throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}let b=0,I=!1,k=t.kvNumHeads?_*t.kvNumHeads:h;if(n&&n.dims.length>0){if(n.dims.length!==3&&n.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==n.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(n.dims.length===3){if(c!==n.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');k=n.dims[2]}else{if(c!==n.dims[2])throw new Error('Input "past_key" and "past_value" shall have the same dim 2 (kv_sequence_length)');k=n.dims[1]*n.dims[3],I=!0}}let E=e.length>4?e[5]:void 0;if(E&&E.dims.length!==1&&E.dims[0]!==l)throw new Error('Input "seqlens" is expected to have 1 dimension and the same dim 0 as batch_size');return{batchSize:l,sequenceLength:d,pastSequenceLength:m,kvSequenceLength:c,totalSequenceLength:-1,maxSequenceLength:-1,inputHiddenSize:0,hiddenSize:h,vHiddenSize:k,headSize:_,vHeadSize:Math.floor(k/t.kvNumHeads),numHeads:t.numHeads,kvNumHeads:t.kvNumHeads,nReps:t.numHeads/t.kvNumHeads,pastPresentShareBuffer:!1,maskType:b,scale:t.scale,broadcastResPosBias:!1,passPastInKv:I,qkvFormat:$}},Bd=he({perm:[0,2,1,3]}),vn=(e,t,r)=>{let i=t,n=r.kvNumHeads;return t.dims.length===3&&r.kvSequenceLength!==0&&(i=t.reshape([r.batchSize,r.kvSequenceLength,n,r.headSize]),i=e.compute(Re(i,Bd.perm),{inputs:[i],outputs:[-1]})[0]),i},Rd=(e,t,r,i)=>{let n=7,a=["type","type"],s=[e*t],u=e*t,l=[{type:12,data:u},{type:12,data:t},{type:12,data:e}],d=h=>{let c=R("seq_lens",r.dataType,r.dims),m=R("total_seq_lens",i.dataType,i.dims),y=K("pos_ids",n,s),_=[{name:"output_size",type:"u32"},{name:"sequence_length",type:"u32"},{name:"batch_size",type:"u32"}];return`
  ${h.registerUniforms(_).declareVariables(c,m,y)}
  ${h.mainStart()}
    ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let total_sequence_length = u32(${m.getByOffset("0")});
    let is_subsequent_prompt = uniforms.sequence_length > 1 && uniforms.sequence_length != total_sequence_length;
    let is_first_prompt = !is_subsequent_prompt && uniforms.sequence_length == total_sequence_length;
    let batch_idx = global_idx / uniforms.sequence_length;
    let sequence_idx = i32(global_idx % uniforms.sequence_length);
    var pos_id: i32 = 0;
    let seqlen = ${c.getByOffset("batch_idx")};
    let total_seqlen = seqlen + 1;
    if (is_first_prompt) {
      if (sequence_idx < total_seqlen) {
        pos_id = sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (is_subsequent_prompt) {
      let past_seqlen = total_seqlen - i32(uniforms.sequence_length);
      if (past_seqlen + sequence_idx < total_seqlen) {
        pos_id = past_seqlen + sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (global_idx < uniforms.batch_size) {
      ${y.setByOffset("global_idx","seqlen")}
    };
  }
  `};return{name:"GeneratePositionIds",shaderCache:{hint:`${e};${t}`,inputDependencies:a},getRunData:()=>({outputs:[{dims:s,dataType:n}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:l}),getShaderSource:d}},Nd=(e,t)=>{var k;let r=Md(e.inputs,t);if(e.inputs[0].dims.length===5)throw new Error("Packed QKV is not implemented");if(((k=e.inputs[1])==null?void 0:k.dims.length)===5)throw new Error("Packed KV is not implemented");let i=e.inputs[0],n=e.inputs[1]&&e.inputs[1].dims.length>0?e.inputs[1]:void 0,a=e.inputs[2]&&e.inputs[2].dims.length>0?e.inputs[2]:void 0,s=e.inputs[3]&&e.inputs[3].dims.length!==0?e.inputs[3]:void 0,u=e.inputs[4]&&e.inputs[4].dims.length!==0?e.inputs[4]:void 0,l=e.inputs.length>4?e.inputs[5]:void 0,d=e.inputs.length>5?e.inputs[6]:void 0,h=r.kvNumHeads?r.kvNumHeads:r.numHeads,c=he({axis:2,numOutputs:3,splitSizes:[r.numHeads*r.headSize,h*r.headSize,h*r.headSize]}),[m,y,_]=!n&&!a?e.compute($n([i],c),{inputs:[i],outputs:[-1,-1,-1]}):[i,n,a],w,T;if(t.doRotary){let E=e.compute(Rd(r.batchSize,r.sequenceLength,l,d),{inputs:[l,d],outputs:[-1]})[0],C=e.inputs[7],A=e.inputs[8],x=he({interleaved:t.rotaryInterleaved!==0,numHeads:r.numHeads,rotaryEmbeddingDim:0,scale:t.scale}),N=[m,E,C,A],D=[-1];w=e.compute(qr(N,x),{inputs:N,outputs:D})[0],N.splice(0,1,y);let H=he({interleaved:t.rotaryInterleaved!==0,numHeads:r.kvNumHeads,rotaryEmbeddingDim:0,scale:t.scale});T=e.compute(qr(N,H),{inputs:N,outputs:D})[0]}let $=ur(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,t.doRotary?w:m,void 0,0),b=vn(e,t.doRotary?T:y,r),I=vn(e,_,r);ir(e,$,b,I,void 0,void 0,s,u,void 0,r,l,d)}}),xn,Dd,Pd,Ud,Fm=q(()=>{te(),re(),ut(),ne(),xn=(e,t,r,i,n,a,s,u)=>{let l=ve(a),d=l===1?"f32":`vec${l}f`,h=l===1?"vec2f":`mat2x${l}f`,c=n*s,m=64;c===1&&(m=256);let y=[n,s,a/l],_=[n,s,2],w=["rank","type","type"],T=[];T.push(...Y(y,_));let $=b=>{let I=R("x",t.dataType,3,l),k=R("scale",r.dataType,r.dims),E=R("bias",i.dataType,i.dims),C=K("output",1,3,2),A=[I,k,E,C];return`
  var<workgroup> workgroup_shared : array<${h}, ${m}>;
  const workgroup_size = ${m}u;
  ${b.declareVariables(...A)}
  ${b.mainStart(m)}
    let batch = workgroup_index / uniforms.x_shape[1];
    let channel = workgroup_index % uniforms.x_shape[1];
    let hight = uniforms.x_shape[2];
    // initialize workgroup memory
    var sum = ${d}(0);
    var squared_sum = ${d}(0);
    for (var h = local_idx; h < hight; h += workgroup_size) {
      let value = ${d}(${I.get("batch","channel","h")});
      sum += value;
      squared_sum += value * value;
    }
    workgroup_shared[local_idx] = ${h}(sum, squared_sum);
    workgroupBarrier();

    for (var currSize = workgroup_size >> 1;  currSize > 0; currSize = currSize >> 1) {
      if (local_idx < currSize) {
        workgroup_shared[local_idx] = workgroup_shared[local_idx] + workgroup_shared[local_idx + currSize];
      }
      workgroupBarrier();
    }
    if (local_idx == 0) {
      let sum_final = ${ot("workgroup_shared[0][0]",l)} / f32(hight * ${l});
      let squared_sum_final = ${ot("workgroup_shared[0][1]",l)} / f32(hight * ${l});

      let inv_std_dev = inverseSqrt(squared_sum_final - sum_final * sum_final + f32(${u}));
      let channel_scale = inv_std_dev * f32(scale[channel]);
      let channel_shift = f32(bias[channel]) - sum_final * channel_scale;
      output[workgroup_index] = vec2f(channel_scale, channel_shift);
    }
  }`};return e.compute({name:"InstanceNormComputeChannelScaleShift",shaderCache:{hint:`${l};${u};${m}`,inputDependencies:w},getRunData:()=>({outputs:[{dims:_,dataType:1}],dispatchGroup:{x:c},programUniforms:T}),getShaderSource:$},{inputs:[t,r,i],outputs:[-1]})[0]},Dd=(e,t,r)=>{let i=t[0].dims,n=i,a=2,s=i[0],u=i[1],l=O.sizeFromDimension(i,a),d=ve(l),h=O.size(n)/d,c=xn(e,t[0],t[1],t[2],s,l,u,r.epsilon),m=[s,u,l/d],y=[s,u],_=["type","none"],w=T=>{let $=R("x",t[0].dataType,m.length,d),b=R("scale_shift",1,y.length,2),I=K("output",t[0].dataType,m.length,d),k=[$,b,I];return`
  ${T.registerUniform("output_size","u32").declareVariables(...k)}
  ${T.mainStart()}
  ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let outputIndices = ${I.offsetToIndices("global_idx")};
      let batch = outputIndices[0];
      let channel = outputIndices[1];
      let scale_shift = ${b.getByIndices("vec2<u32>(batch, channel)")};
      let value = ${$.getByOffset("global_idx")} * ${I.type.value}(scale_shift.x) + ${I.type.value}(scale_shift.y);
      ${I.setByOffset("global_idx","value")};
  }`};e.compute({name:"InstanceNormalization",shaderCache:{hint:`${d}`,inputDependencies:_},getRunData:()=>({outputs:[{dims:n,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:[{type:12,data:h},...Y(m,y,m)]}),getShaderSource:w},{inputs:[t[0],c]})},Pd=(e,t,r)=>{let i=t[0].dims,n=i,a=i[0],s=i[i.length-1],u=O.sizeFromDimension(i,1)/s,l=ve(s),d=O.size(n)/l,h=[{type:12,data:u},{type:12,data:Math.floor(s/l)}],c=["type","type"],m=!1,y=[0,i.length-1];for(let $=0;$<i.length-2;$++)m=m||i[$+1]!==1,y.push($+1);m=m&&i[i.length-1]!==1;let _=m?e.compute(Re(e.inputs[0],y),{inputs:[e.inputs[0]],outputs:[-1]})[0]:e.inputs[0].reshape(Array.from({length:i.length},($,b)=>i[y[b]])),w=xn(e,_,t[1],t[2],a,u,s,r.epsilon),T=$=>{let b=ke(t[0].dataType),I=l===1?"vec2f":`mat${l}x2f`,k=A=>{let x=A===0?"x":"y",N=l===1?"f32":`vec${l}f`;switch(l){case 1:return`${b}(${N}(scale.${x}))`;case 2:return`vec2<${b}>(${N}(scale[0].${x}, scale[1].${x}))`;case 4:return`vec4<${b}>(${N}(scale[0].${x}, scale[1].${x}, scale[2].${x}, scale[3].${x}))`;default:throw new Error(`Not supported compoents ${l}`)}},E=R("input",t[0].dataType,t[0].dims,l),C=K("output",t[0].dataType,n,l);return`
  @group(0) @binding(0) var<storage, read> input : array<${E.type.storage}>;
  @group(0) @binding(1) var<storage, read> scale_input : array<${I}>;
  @group(0) @binding(2) var<storage, read_write> output : array<${C.type.storage}>;
  struct Uniforms {H: u32, C : u32};
  @group(0) @binding(3) var<uniform> uniforms: Uniforms;

  ${$.mainStart()}
    let current_image_number = global_idx / (uniforms.C * uniforms.H);
    let current_channel_number = global_idx % uniforms.C;

    let scale_offset = current_image_number * uniforms.C + current_channel_number;
    let scale = scale_input[scale_offset];
    output[global_idx] = fma(input[global_idx], ${k(0)}, ${k(1)});
  }`};e.compute({name:"InstanceNormalizationNHWC",shaderCache:{hint:`${l}`,inputDependencies:c},getRunData:()=>({outputs:[{dims:n,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:h}),getShaderSource:T},{inputs:[t[0],w]})},Ud=(e,t)=>{t.format==="NHWC"?Pd(e,e.inputs,t):Dd(e,e.inputs,t)}}),qd,Ld,Wd,jm=q(()=>{te(),re(),ne(),qd=e=>{if(!e||e.length<2)throw new Error("layerNorm requires at least 2 inputs.")},Ld=(e,t,r)=>{let i=t.simplified,n=e[0].dims,a=e[1],s=!i&&e[2],u=n,l=O.normalizeAxis(t.axis,n.length),d=O.sizeToDimension(n,l),h=O.sizeFromDimension(n,l),c=O.size(a.dims),m=s?O.size(s.dims):0;if(c!==h||s&&m!==h)throw new Error(`Size of X.shape()[axis:] == ${h}.
       Size of scale and bias (if provided) must match this.
       Got scale size of ${c} and bias size of ${m}`);let y=[];for(let E=0;E<n.length;++E)E<l?y.push(n[E]):y.push(1);let _=ve(h),w=["type","type"],T=[{type:12,data:d},{type:1,data:h},{type:12,data:Math.floor(h/_)},{type:1,data:t.epsilon}];s&&w.push("type");let $=r>1,b=r>2,I=E=>{let C=ke(e[0].dataType),A=[R("x",e[0].dataType,e[0].dims,_),R("scale",a.dataType,a.dims,_)];s&&A.push(R("bias",s.dataType,s.dims,_)),A.push(K("output",e[0].dataType,u,_)),$&&A.push(K("mean_data_output",1,y)),b&&A.push(K("inv_std_output",1,y));let x=[{name:"norm_count",type:"u32"},{name:"norm_size",type:"f32"},{name:"norm_size_vectorized",type:"u32"},{name:"epsilon",type:"f32"}];return`
  ${E.registerUniforms(x).declareVariables(...A)}
  ${E.mainStart()}
    ${E.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.norm_count")}
    let offset = global_idx * uniforms.norm_size_vectorized;
    var mean_vector = ${Vi("f32",_)};
    var mean_square_vector = ${Vi("f32",_)};

    for (var h: u32 = 0u; h < uniforms.norm_size_vectorized; h++) {
      let value = ${Vt(C,_,"x[h + offset]")};
      mean_vector += value;
      mean_square_vector += value * value;
    }
    let mean = ${ot("mean_vector",_)} / uniforms.norm_size;
    let inv_std_dev = inverseSqrt(${ot("mean_square_vector",_)} / uniforms.norm_size ${i?"":"- mean * mean"} + uniforms.epsilon);

    for (var j: u32 = 0; j < uniforms.norm_size_vectorized; j++) {
      let f32input = ${Vt(C,_,"x[j + offset]")};
      let f32scale = ${Vt(C,_,"scale[j]")};
      output[j + offset] = ${A[0].type.value}((f32input ${i?"":"- mean"}) * inv_std_dev * f32scale
        ${s?`+ ${Vt(C,_,"bias[j]")}`:""}
      );
    }

    ${$?"mean_data_output[global_idx] = mean":""};
    ${b?"inv_std_output[global_idx] = inv_std_dev":""};
  }`},k=[{dims:u,dataType:e[0].dataType}];return $&&k.push({dims:y,dataType:1}),b&&k.push({dims:y,dataType:1}),{name:"LayerNormalization",shaderCache:{hint:`${_};${r};${i}`,inputDependencies:w},getRunData:()=>({outputs:k,dispatchGroup:{x:Math.ceil(d/64)},programUniforms:T}),getShaderSource:I}},Wd=(e,t)=>{qd(e.inputs),e.compute(Ld(e.inputs,t,e.outputCount))}}),Vd,Gd,Km=q(()=>{re(),an(),ln(),Vd=e=>{if(!e||e.length!==2)throw new Error("MatMul requires 2 inputs.");if(e[0].dims[e[0].dims.length-1]!==e[1].dims[e[1].dims.length-2])throw new Error("shared dimension does not match.")},Gd=e=>{Vd(e.inputs);let t=Lt.calcShape(e.inputs[0].dims,e.inputs[1].dims,!0);if(!t)throw new Error("Can't use matmul on the given tensors");let r=t[t.length-1],i=e.inputs[0].dims[e.inputs[0].dims.length-1];if(r<8&&i<8)e.compute(nn(e.inputs,{activation:""},t));else{let n=t[t.length-2],a=O.size(e.inputs[0].dims.slice(0,-2)),s=O.size(e.inputs[1].dims.slice(0,-2));if(a!==1&&n===1&&s===1){let u=e.inputs[0].reshape([1,a,i]),l=e.inputs[1].reshape([1,i,r]),d=[1,a,r],h=[u,l];e.compute(Nr(h,{activation:""},t,d),{inputs:h})}else e.compute(Nr(e.inputs,{activation:""},t))}}}),Hd,Fd,jd,Kd,Qd,Qm=q(()=>{te(),re(),xe(),ne(),Hd=(e,t)=>{if(e.length<3||e.length>4)throw new Error("MatMulNBits requires 3 or 4 inputs");let r=e[0],i=r.dims.length;if(r.dims[i-1]!==t.k)throw new Error("The last dim of input shape does not match the k value");let n=Math.floor((t.k+t.blockSize-1)/t.blockSize),a=t.blockSize/8*t.bits,s=e[1];if(!O.areEqual(s.dims,[t.n,n,a]))throw new Error("The second inputs must be 3D tensor with shape N X nBlocksPerCol X blobSize");let u=e[2].dims;if(O.size(u)!==t.n*n)throw new Error("scales input size error.");if(e.length===4){let l=e[3].dims,d=t.n*(t.bits===8?n:Math.floor((n*t.bits+7)/8));if(O.size(l)!==d)throw new Error("zeroPoints input size error.")}},Fd=(e,t)=>{let r=e[0].dims,i=r.length,n=r[i-2],a=t.k,s=t.n,u=r.slice(0,i-2),l=O.size(u),d=e[1].dims[2]/4,h=e[0].dataType,c=ve(t.k),m=ve(d),y=ve(s),_=u.concat([n,s]),w=n>1&&s/y%2===0?2:1,T=O.size(_)/y/w,$=64,b=[],I=[l,n,a/c],k=O.convertShape(e[1].dims).slice();k.splice(-1,1,d/m),b.push(...Y(I)),b.push(...Y(k)),b.push(...Y(e[2].dims)),e.length===4&&b.push(...Y(O.convertShape(e[3].dims)));let E=[l,n,s/y];b.push(...Y(E));let C=A=>{let x=I.length,N=R("a",e[0].dataType,x,c),D=R("b",12,k.length,m),H=R("scales",e[2].dataType,e[2].dims.length),G=[N,D,H],Q=e.length===4?R("zero_points",12,e[3].dims.length):void 0;Q&&G.push(Q);let M=E.length,j=K("output",e[0].dataType,M,y),F=ke(e[0].dataType),X=(()=>{switch(c){case 1:return`array<${F}, 8>`;case 2:return`mat4x2<${F}>`;case 4:return`mat2x4<${F}>`;default:throw new Error(`${c}-component is not supported.`)}})(),le=()=>{let P=`
          // reuse a data
            var input_offset = ${N.indicesToOffset(`${N.type.indices}(batch, row, word_offset)`)};
            var a_data: ${X};
            for (var j: u32 = 0; j < ${8/c}; j++) {
              a_data[j] = ${N.getByOffset("input_offset")};
              input_offset++;
            }
          `;for(let U=0;U<y*w;U++)P+=`
            b_value = ${m===1?`b${U}_data`:`b${U}_data[i]`};
            b_value_lower = unpack4xU8(b_value & b_mask);
            b_value_upper = unpack4xU8((b_value >> 4) & b_mask);
            b_quantized_values = ${X}(${Array.from({length:4},(J,ee)=>`${F}(b_value_lower[${ee}]), ${F}(b_value_upper[${ee}])`).join(", ")});
            b_dequantized_values = ${c===1?`${X}(${Array.from({length:8},(J,ee)=>`(b_quantized_values[${ee}] - ${Q?`zero_point${U}`:"zero_point"}) * scale${U}`).join(", ")});`:`(b_quantized_values - ${X}(${Array(8).fill(`${Q?`zero_point${U}`:"zero_point"}`).join(",")})) * scale${U};`};
            workgroup_shared[local_id.x * ${w} + ${Math.floor(U/y)}]${y>1?`[${U%y}]`:""} += ${Array.from({length:8/c},(J,ee)=>`${c===1?`a_data[${ee}] * b_dequantized_values[${ee}]`:`dot(a_data[${ee}], b_dequantized_values[${ee}])`}`).join(" + ")};
          `;return P},L=()=>{let P=`
            var col_index = col * ${y};
            ${Q?`
            let zero_point_bytes_per_col = (nBlocksPerCol + 1) / 2;
            var zero_point_byte_count: u32;
            var zero_point_word_index: u32;
            var zero_point_byte_offset: u32;
            let zero_point_nibble_offset: u32 = block & 0x1u;
            var zero_point_bits_offset: u32;
            var zero_point_word: u32;`:`
            // The default zero point is 8 for unsigned 4-bit quantization.
            let zero_point = ${F}(8);`}
            `;for(let U=0;U<y*w;U++)P+=`
            let scale${U} = ${H.getByOffset("col_index * nBlocksPerCol + block")};
            ${Q?`
            zero_point_byte_count = col_index * zero_point_bytes_per_col + (block >> 0x1u);
            zero_point_word_index = zero_point_byte_count >> 0x2u;
            zero_point_byte_offset = zero_point_byte_count & 0x3u;
            zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_nibble_offset << 2);
            zero_point_word = ${Q.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point${U} = ${F}((zero_point_word) & 0xFu);`:""}
            col_index += 1;`;return P},ge=()=>{let P=`col_index = col * ${y};`;for(let U=0;U<y*w;U++)P+=`
            let b${U}_data = ${D.getByIndices(`${D.type.indices}(col_index, block, word)`)};
            col_index += 1;`;return P+=`
            var b_value: u32;
            let b_mask: u32 = 0x0F0F0F0Fu;
            var b_value_lower: vec4<u32>;
            var b_value_upper: vec4<u32>;
            var b_quantized_values: ${X};
            var b_dequantized_values: ${X};`,P};return`
        var<workgroup> workgroup_shared: array<${j.type.value}, ${w*$}>;
        ${A.declareVariables(...G,j)}
        ${A.mainStart([$,1,1])}
          let output_indices = ${j.offsetToIndices(`(global_idx / ${$}) * ${w}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let nBlocksPerCol = uniforms.b_shape[1];

          for (var block = local_id.x; block < nBlocksPerCol; block += ${$}) {
            //process one block
            var word_offset: u32 = block * ${t.blockSize/c};
            ${L()}
            for (var word: u32 = 0; word < ${d}; word += ${m}) {
              ${ge()}
              for (var i: u32 = 0; i < ${m}; i++) {
                ${le()}
                word_offset += ${8/c};
              }
            }
          }
          workgroupBarrier();

          if (local_id.x < ${w}) {
            var output_value: ${j.type.value} = ${j.type.value}(0);
            var workgroup_shared_offset: u32 = local_id.x;
            for (var b: u32 = 0u; b < ${$}u; b++) {
              output_value += workgroup_shared[workgroup_shared_offset];
              workgroup_shared_offset += ${w};
            }
            ${j.setByIndices(`${j.type.indices}(batch, row, col + local_id.x)`,"output_value")};
          }
        }`};return{name:"MatMulNBits",shaderCache:{hint:`${t.blockSize};${t.bits};${c};${m};${y};${w};${$}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:_,dataType:h}],dispatchGroup:{x:T},programUniforms:b}),getShaderSource:C}},jd=(e,t)=>{let r=e[0].dims,i=r.length,n=r[i-2],a=t.k,s=t.n,u=r.slice(0,i-2),l=O.size(u),d=e[1].dims[2]/4,h=e[0].dataType,c=ve(t.k),m=ve(d),y=u.concat([n,s]),_=128,w=s%8===0?8:s%4===0?4:1,T=_/w,$=T*m*8,b=$/c,I=$/t.blockSize,k=O.size(y)/w,E=[],C=[l,n,a/c],A=O.convertShape(e[1].dims).slice();A.splice(-1,1,d/m),E.push(...Y(C)),E.push(...Y(A)),E.push(...Y(e[2].dims)),e.length===4&&E.push(...Y(O.convertShape(e[3].dims)));let x=[l,n,s];E.push(...Y(x));let N=D=>{let H=C.length,G=R("a",e[0].dataType,H,c),Q=R("b",12,A.length,m),M=R("scales",e[2].dataType,e[2].dims.length),j=[G,Q,M],F=e.length===4?R("zero_points",12,e[3].dims.length):void 0;F&&j.push(F);let X=x.length,le=K("output",e[0].dataType,X),L=ke(e[0].dataType),ge=()=>{switch(c){case 1:return`
          let a_data0 = vec4<${L}>(sub_a[word_offset], sub_a[word_offset + 1], sub_a[word_offset + 2], sub_a[word_offset + 3]);
          let a_data1 = vec4<${L}>(sub_a[word_offset + 4], sub_a[word_offset + 5], sub_a[word_offset + 6], sub_a[word_offset + 7]);`;case 2:return`
          let a_data0 = vec4<${L}>(sub_a[word_offset], sub_a[word_offset + 1]);
          let a_data1 = vec4<${L}>(sub_a[word_offset + 2], sub_a[word_offset + 3]);`;case 4:return`
          let a_data0 = sub_a[word_offset];
          let a_data1 = sub_a[word_offset + 1];`;default:throw new Error(`${c}-component is not supported.`)}};return`
        var<workgroup> sub_a: array<${G.type.value}, ${b}>;
        var<workgroup> inter_results: array<array<${le.type.value}, ${T}>, ${w}>;
        ${D.declareVariables(...j,le)}
        ${D.mainStart([T,w,1])}
          let output_indices = ${le.offsetToIndices(`workgroup_index * ${w}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let n_blocks_per_col = uniforms.b_shape[1];
          let num_tiles =  (n_blocks_per_col - 1) / ${I} + 1;

          // Loop over shared dimension.
          for (var tile: u32 = 0; tile < num_tiles; tile += 1) {
            let a_col_start = tile * ${b};
            // load one tile A data into shared memory.
            for (var a_offset = local_idx; a_offset < ${b}; a_offset += ${_})
            {
              let a_col = a_col_start + a_offset;
              if (a_col < uniforms.a_shape[2])
              {
                sub_a[a_offset] = ${G.getByIndices(`${G.type.indices}(batch, row, a_col)`)};
              } else {
                sub_a[a_offset] = ${G.type.value}(0);
              }
            }
            workgroupBarrier();

            // each thread process one block
            let b_row = col + local_id.y;
            let block = tile * ${I} + local_id.x;
            ${F?`
            let zero_point_bytes_per_col = (n_blocks_per_col + 1) / 2;
            let zero_point_byte_count = b_row * zero_point_bytes_per_col + (block >> 0x1u);
            let zero_point_word_index = zero_point_byte_count >> 0x2u;
            let zero_point_byte_offset = zero_point_byte_count & 0x3u;
            let zero_point_nibble_offset: u32 = block & 0x1u;
            let zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_nibble_offset << 2);
            let zero_point_word = ${F.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point = ${L}((zero_point_word) & 0xFu);`:`
            // The default zero point is 8 for unsigned 4-bit quantization.
            let zero_point = ${L}(8);`}
            let scale = ${M.getByOffset("b_row * n_blocks_per_col + block")};
            let b_data = ${Q.getByIndices(`${Q.type.indices}(b_row, block, 0)`)};
            var word_offset = local_id.x * ${t.blockSize/c};
            for (var i: u32 = 0; i < ${m}; i++) {
              ${ge()}
              let b_value = ${m===1?"b_data":"b_data[i]"};
              let b_value_lower = unpack4xU8(b_value & 0x0F0F0F0Fu);
              let b_value_upper = unpack4xU8((b_value >> 4) & 0x0F0F0F0Fu);
              let b_quantized_values = mat2x4<${L}>(${Array.from({length:4},(P,U)=>`${L}(b_value_lower[${U}]), ${L}(b_value_upper[${U}])`).join(", ")});
              let b_dequantized_values = (b_quantized_values - mat2x4<${L}>(${Array(8).fill("zero_point").join(",")})) * scale;
              inter_results[local_id.y][local_id.x] += ${Array.from({length:2},(P,U)=>`${`dot(a_data${U}, b_dequantized_values[${U}])`}`).join(" + ")};
              word_offset += ${8/c};
            }
            workgroupBarrier();
          }

          if (local_idx < ${w}) {
            var output_value: ${le.type.value} = ${le.type.value}(0);
            for (var b = 0u; b < ${T}; b++) {
              output_value += inter_results[local_idx][b];
            }
            if (col + local_idx < uniforms.output_shape[2])
            {
              ${le.setByIndices(`${le.type.indices}(batch, row, col + local_idx)`,"output_value")}
            }
          }
        }`};return{name:"BlockwiseMatMulNBits32",shaderCache:{hint:`${t.blockSize};${c};${m};${T};${w}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:y,dataType:h}],dispatchGroup:{x:k},programUniforms:E}),getShaderSource:N}},Kd=(e,t)=>{Hd(e.inputs,t),t.blockSize===32&&e.adapterInfo.isVendor("intel")&&e.adapterInfo.isArchitecture("gen-12lp")?e.compute(jd(e.inputs,t)):e.compute(Fd(e.inputs,t))},Qd=e=>he(e)}),Zd,Yd,Xd,Jd,ep,tp,rp,ip,np,Zm=q(()=>{te(),re(),ne(),Zd=e=>{if(!e||e.length<1)throw new Error("Too few inputs");if(e[0].dataType!==1&&e[0].dataType!==10)throw new Error("Input type must be float or float16.");if(e.length>=2){let t=e[0].dims.length*2===e[1].dims[0];if(e.length===4&&(t=e[3].dims[0]*2===e[1].dims[0]),!t)throw new Error("The pads should be a 1D tensor of shape [2 * input_rank] or [2 * num_axes].")}},Yd=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
            k = i32(${e.indicesGet("indices",n)}) - ${Z("uniforms.pads",n,r)};
            if (k < 0) {
              break;
            }
            if (k >= i32(${Z("uniforms.x_shape",n,t)})) {
              break;
            }
            offset += k * i32(${Z("uniforms.x_strides",n,t)});
        `;return`
          value = ${e.type.value}(uniforms.constant_value);
          for (var i = 0; i < 1; i++) {
            var offset = 0;
            var k = 0;
            ${i}
            value = x[offset];
          }
      `},Xd=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${Z("uniforms.pads",n,r)};
                if (k < 0) {
                  k = -k;
                }
                {
                  let _2n_1 = 2 * (i32(${Z("uniforms.x_shape",n,t)}) - 1);
                  k = k % _2n_1;
                  if(k >= i32(${Z("uniforms.x_shape",n,t)})) {
                    k = _2n_1 - k;
                  }
                }
                offset += k * i32(${Z("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},Jd=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${Z("uniforms.pads",n,r)};
                if (k < 0) {
                  k = 0;
                }
                if (k >= i32(${Z("uniforms.x_shape",n,t)})) {
                  k = i32(${Z("uniforms.x_shape",n,t)}) - 1;
                }
                offset += k * i32(${Z("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},ep=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${Z("uniforms.pads",n,r)};
                if (k < 0)  {
                  k += i32(${Z("uniforms.x_shape",n,t)}]);
                }
                if (k >= i32(${Z("uniforms.x_shape",n,t)})) {
                  k -= i32(${Z("uniforms.x_shape",n,t)});
                }
                offset += k * i32(${Z("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},tp=(e,t,r)=>{switch(r.mode){case 0:return Yd(e,t,r.pads.length);case 1:return Xd(e,t,r.pads.length);case 2:return Jd(e,t,r.pads.length);case 3:return ep(e,t,r.pads.length);default:throw new Error("Invalid mode")}},rp=(e,t)=>{let r=O.padShape(e[0].dims.slice(),t.pads),i=e[0].dims,n=O.size(r),a=[{type:12,data:n},{type:6,data:t.pads}],s=e.length>=3&&e[2].data;t.mode===0&&a.push({type:s?e[2].dataType:1,data:t.value}),a.push(...Y(e[0].dims,r));let u=["rank"],l=d=>{let h=K("output",e[0].dataType,r.length),c=R("x",e[0].dataType,i.length),m=c.type.value,y=tp(h,i.length,t),_=[{name:"output_size",type:"u32"},{name:"pads",type:"i32",length:t.pads.length}];return t.mode===0&&_.push({name:"constant_value",type:s?m:"f32"}),`
            ${d.registerUniforms(_).declareVariables(c,h)}
            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

            let indices = ${h.offsetToIndices("global_idx")};

            var value = ${m}(0);
            ${y}
            output[global_idx] = value;
        }`};return{name:"Pad",shaderCache:{hint:`${t.mode}${s}`,inputDependencies:u},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(O.size(r)/64)},programUniforms:a}),getShaderSource:l}},ip=(e,t)=>{if(e.length>1){let r=e[1].getBigInt64Array(),i=e.length>=3&&e[2].data?e[2].dataType===10?e[2].getUint16Array()[0]:e[2].getFloat32Array()[0]:0,n=e[0].dims.length,a=new Int32Array(2*n).fill(0);if(e.length>=4){let u=e[3].getBigInt64Array();for(let l=0;l<u.length;l++)a[Number(u[l])]=Number(r[l]),a[Number(u[l])+n]=Number(r[l+u.length])}else r.forEach((u,l)=>a[Number(l)]=Number(u));let s=[];return a.forEach(u=>s.push(u)),{mode:t.mode,value:i,pads:s}}else return t},np=(e,t)=>{Zd(e.inputs);let r=ip(e.inputs,t);e.compute(rp(e.inputs,r),{inputs:[0]})}}),lr,Tn,Sn,kn,In,ap,sp,En,zn,op,up,Cn,lp,dp,An,pp,cp,hp,fp,Ym=q(()=>{Pe(),te(),re(),ne(),lr=e=>{if(me.webgpu.validateInputContent&&(!e||e.length!==1))throw new Error("Pool ops requires 1 input.")},Tn=(e,t,r)=>{let i=t.format==="NHWC",n=e.dims.slice();i&&n.splice(1,0,n.pop());let a=Object.hasOwnProperty.call(t,"dilations"),s=t.kernelShape.slice(),u=t.strides.slice(),l=a?t.dilations.slice():[],d=t.pads.slice();zr.adjustPoolAttributes(r,n,s,u,l,d);let h=zr.computePoolOutputShape(r,n,u,l,s,d,t.autoPad),c=Object.assign({},t);a?Object.assign(c,{kernelShape:s,strides:u,pads:d,dilations:l,cacheKey:t.cacheKey}):Object.assign(c,{kernelShape:s,strides:u,pads:d,cacheKey:t.cacheKey});let m=h.slice();return m.push(m.splice(1,1)[0]),[c,i?m:h]},Sn=(e,t)=>{let r=t.format==="NHWC",i=O.size(e),n=O.size(t.kernelShape),a=[{type:12,data:i},{type:12,data:n}],s=[{name:"outputSize",type:"u32"},{name:"kernelSize",type:"u32"}];if(t.kernelShape.length<=2){let u=t.kernelShape[t.kernelShape.length-1],l=t.strides[t.strides.length-1],d=t.pads[t.pads.length/2-1],h=t.pads[t.pads.length-1],c=!!(d+h);a.push({type:12,data:u},{type:12,data:l},{type:12,data:d},{type:12,data:h}),s.push({name:"kw",type:"u32"},{name:"sw",type:"u32"},{name:"pwStart",type:"u32"},{name:"pwEnd",type:"u32"});let m=!1;if(t.kernelShape.length===2){let y=t.kernelShape[t.kernelShape.length-2],_=t.strides[t.strides.length-2],w=t.pads[t.pads.length/2-2],T=t.pads[t.pads.length-2];m=!!(w+T),a.push({type:12,data:y},{type:12,data:_},{type:12,data:w},{type:12,data:T}),s.push({name:"kh",type:"u32"},{name:"sh",type:"u32"},{name:"phStart",type:"u32"},{name:"phEnd",type:"u32"})}return[a,s,!0,c,m]}else{if(r)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let u=O.computeStrides(t.kernelShape);a.push({type:12,data:u},{type:12,data:t.pads},{type:12,data:t.strides}),s.push({name:"kernelStrides",type:"u32",length:u.length},{name:"pads",type:"u32",length:t.pads.length},{name:"strides",type:"u32",length:t.strides.length});let l=t.pads.reduce((d,h)=>d+h);return[a,s,!!l,!1,!1]}},kn=(e,t,r,i,n,a,s,u,l,d,h,c)=>{let m=n.format==="NHWC",y=t.type.value,_=K("output",t.type.tensor,i);if(n.kernelShape.length<=2){let w="",T="",$="",b=r-(m?2:1);if(h?w=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${b}] = indices[${b}] * uniforms.sw - uniforms.pwStart + i;
                  if (xIndices[${b}] < 0 || xIndices[${b}]
                      >= uniforms.x_shape[${b}]) {
                    pad++;
                    continue;
                  }
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${a}
                }`:w=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${b}] = indices[${b}] * uniforms.sw - uniforms.pwStart + i;
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${a}
                }`,n.kernelShape.length===2){let I=r-(m?3:2);c?T=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${I}] = indices[${I}] * uniforms.sh - uniforms.phStart + j;
                  if (xIndices[${I}] < 0 || xIndices[${I}] >= uniforms.x_shape[${I}]) {
                    pad += i32(uniforms.kw);
                    continue;
                  }
              `:T=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${I}] = indices[${I}] * uniforms.sh - uniforms.phStart + j;
                `,$=`
              }
            `}return`
            ${e.registerUniforms(l).declareVariables(t,_)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

              let indices = ${_.offsetToIndices("global_idx")};
              var xIndices = ${_.offsetToIndices("global_idx")};

              var value = ${y}(${u});
              var pad = 0;
              ${T}
              ${w}
              ${$}
              ${s}

              output[global_idx] = value;
            }`}else{if(m)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let w=n.kernelShape.length,T=n.pads.length,$="";return d?$=`
                if (xIndices[j] >= uniforms.x_shape[j]) {
                  pad++;
                  isPad = true;
                  break;
                }
              }
              if (!isPad) {
                let x_val = x[${t.indicesToOffset("xIndices")}];
                ${a}
              }`:$=`
              }
              let x_val = x[${t.indicesToOffset("xIndices")}];
              ${a}
            `,`
            ${e.registerUniforms(l).declareVariables(t,_)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
              let indices = ${_.offsetToIndices("global_idx")};
              var xIndices = ${_.offsetToIndices("global_idx")};

              var offsets: array<u32, ${w}>;

              var value = ${y}(${u});
              var pad = 0;
              var isPad = false;

              for (var i: u32 = 0u; i < uniforms.kernelSize; i++) {
                var offset = i;
                for (var j = 0u; j < ${w-1}u; j++) {
                  offsets[j] = offset / ${Z("uniforms.kernelStrides","j",w)};
                  offset -= offsets[j] * ${Z("uniforms.kernelStrides","j",w)};
                }
                offsets[${w-1}] = offset;

                isPad = false;
                for (var j = ${r-w}u; j < ${r}u; j++) {
                  xIndices[j] = indices[j] * ${Z("uniforms.strides",`j - ${r-w}u`,w)}
                    + offsets[j - ${r-w}u] - ${Z("uniforms.pads","j - 2u",T)};
                  ${$}
              }
              ${s}

              output[global_idx] = value;
            }`}},In=e=>`${e.format};${e.ceilMode};${e.autoPad};${e.kernelShape.length}`,ap=e=>`${In(e)};${e.countIncludePad}`,sp=e=>`${In(e)};${e.storageOrder};${e.dilations}`,En=e=>({format:e.format,autoPad:["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],ceilMode:e.ceil_mode,kernelShape:e.kernel_shape,strides:e.strides,pads:e.pads}),zn=(e,t,r,i)=>{let[n,a]=Tn(t,i,r),s=R("x",t.dataType,t.dims.length),u=s.type.value,l="value += x_val;",d="";n.countIncludePad?d+=`value /= ${u}(uniforms.kernelSize);`:d+=`value /= ${u}(i32(uniforms.kernelSize) - pad);`;let[h,c,m,y,_]=Sn(a,n);h.push(...Y(t.dims,a));let w=["rank"];return{name:e,shaderCache:{hint:`${i.cacheKey};${m};${y};${_}`,inputDependencies:w},getRunData:()=>({outputs:[{dims:a,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(O.size(a)/64)},programUniforms:h}),getShaderSource:T=>kn(T,s,t.dims.length,a.length,n,l,d,0,c,m,y,_)}},op=e=>{let t=e.count_include_pad!==0,r=En(e);if(r.ceilMode!==0)throw new Error("using ceil() in shape computation is not yet supported for AveragePool");let i={countIncludePad:t,...r,cacheKey:""};return{...i,cacheKey:ap(i)}},up=(e,t)=>{lr(e.inputs),e.compute(zn("AveragePool",e.inputs[0],!1,t))},Cn={autoPad:"",ceilMode:0,countIncludePad:!1,kernelShape:[],strides:[],pads:[],storageOrder:0,dilations:[]},lp=e=>{let t=e.format;return{format:t,...Cn,cacheKey:t}},dp=(e,t)=>{lr(e.inputs),e.compute(zn("GlobalAveragePool",e.inputs[0],!0,t))},An=(e,t,r,i)=>{let[n,a]=Tn(t,i,r),s=`
      value = max(x_val, value);
    `,u="",l=R("x",t.dataType,t.dims.length),d=["rank"],[h,c,m,y,_]=Sn(a,n);return h.push(...Y(t.dims,a)),{name:e,shaderCache:{hint:`${i.cacheKey};${m};${y};${_}`,inputDependencies:d},getRunData:()=>({outputs:[{dims:a,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(O.size(a)/64)},programUniforms:h}),getShaderSource:w=>kn(w,l,t.dims.length,a.length,n,s,u,t.dataType===10?-65504:-1e5,c,m,y,_)}},pp=(e,t)=>{lr(e.inputs),e.compute(An("MaxPool",e.inputs[0],!1,t))},cp=e=>{let t=e.storage_order,r=e.dilations,i=En(e);if(t!==0)throw new Error("column major storage order is not yet supported for MaxPool");if(i.ceilMode!==0)throw new Error("using ceil() in shape computation is not yet supported for MaxPool");let n={storageOrder:t,dilations:r,...i,cacheKey:""};return{...n,cacheKey:sp(n)}},hp=e=>{let t=e.format;return{format:t,...Cn,cacheKey:t}},fp=(e,t)=>{lr(e.inputs),e.compute(An("GlobalMaxPool",e.inputs[0],!0,t))}}),mp,gp,yp,_p,Xm=q(()=>{te(),re(),xe(),ne(),mp=(e,t)=>{if(e.length<2||e.length>3)throw new Error("DequantizeLinear requires 2 or 3 inputs.");if(e.length===3&&e[1].dims===e[2].dims)throw new Error("x-scale and x-zero-point must have the same shape.");if(e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[0].dataType===6&&e.length>2)throw new Error("In the case of dequantizing int32 there is no zero point.");if(e[1].dims.length!==0&&e[1].dims.length!==1&&e[1].dims.length!==e[0].dims.length)throw new Error("scale input must be a scalar, a 1D tensor, or have the same rank as the input tensor.");if(e.length>2){if(e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[1].dims.length!==e[2].dims.length)throw new Error("scale and zero-point inputs must have the same rank.");if(!e[1].dims.map((r,i)=>r===e[2].dims[i]).reduce((r,i)=>r&&i,!0))throw new Error("scale and zero-point inputs must have the same shape.")}if(t.blockSize>0){if(e[1].dims.length===0||e[1].dims.length===1&&e[1].dims[0]===1)throw new Error("blockSize must be set only for block quantization.");if(!e[1].dims.map((n,a)=>a===t.axis||n===e[0].dims[a]).reduce((n,a)=>n&&a,!0))throw new Error("For block qunatization, scale input shape to match the input shape except for the axis");if(e[1].dims.length!==e[0].dims.length)throw new Error("For block qunatization the scale input rank must be the same as the x rank.");let r=e[0].dims[t.axis],i=e[1].dims[t.axis];if(t.blockSize<Math.ceil(r/i)||t.blockSize>Math.ceil(r/(i-1)-1))throw new Error("blockSize must be with in the range [ceil(dI / Si), ceil(dI / (Si - 1) - 1)].")}},gp=(e,t)=>{let r=O.normalizeAxis(t.axis,e[0].dims.length),i=e[0].dataType,n=i===3,a=e[0].dims,s=e[1].dataType,u=O.size(a),l=i===3||i===2,d=l?[Math.ceil(O.size(e[0].dims)/4)]:e[0].dims,h=e[1].dims,c=e.length>2?e[2]:void 0,m=c?l?[Math.ceil(O.size(c.dims)/4)]:c.dims:void 0,y=h.length===0||h.length===1&&h[0]===1,_=y===!1&&h.length===1,w=ve(u),T=y&&(!l||w===4),$=T?w:1,b=T&&!l?w:1,I=R("input",l?12:i,d.length,b),k=R("scale",s,h.length),E=c?R("zero_point",l?12:i,m.length):void 0,C=K("output",s,a.length,$),A=[I,k];E&&A.push(E);let x=[d,h];c&&x.push(m);let N=[{type:12,data:u/$},{type:12,data:r},{type:12,data:t.blockSize},...Y(...x,a)],D=H=>{let G=[{name:"output_size",type:"u32"},{name:"axis",type:"u32"},{name:"block_size",type:"u32"}];return`
      ${H.registerUniforms(G).declareVariables(...A,C)}
      ${H.mainStart()}
          ${H.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let output_indices = ${C.offsetToIndices("global_idx")};

          // Set input x
          ${l?`
            let input = ${I.getByOffset("global_idx / 4")};
            let x_vec = ${n?"unpack4xI8(input)":"unpack4xU8(input)"};
            let x_value = ${$===1?"x_vec[global_idx % 4]":"x_vec"};`:`let x_value = ${I.getByOffset("global_idx")};`};

          // Set scale input
          ${y?`let scale_value= ${k.getByOffset("0")}`:_?`
            let scale_index = ${C.indicesGet("output_indices","uniforms.axis")};
            let scale_value= ${k.getByOffset("scale_index")};`:`
            var scale_indices: ${k.type.indices} = output_indices;
            let index = ${k.indicesGet("scale_indices","uniforms.axis")} / uniforms.block_size;
            ${k.indicesSet("scale_indices","uniforms.axis","index")};
            let scale_value= ${k.getByIndices("scale_indices")};`};

          // Set zero-point input
          ${E?y?l?`
                let zero_point_input = ${E.getByOffset("0")};
                let zero_point_vec =  ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value= zero_point_vec[0]`:`let zero_point_value = ${E.getByOffset("0")}`:_?l?`
                let zero_point_index = ${C.indicesGet("output_indices","uniforms.axis")};
                let zero_point_input = ${E.getByOffset("zero_point_index / 4")};
                let zero_point_vec =  ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_index % 4]`:`
                let zero_point_index = ${C.indicesGet("output_indices","uniforms.axis")};
                let zero_point_value = ${E.getByOffset("zero_point_index")};`:l?`
                let zero_point_offset = ${k.indicesToOffset("scale_indices")};
                let zero_point_input = ${E.getByOffset("zero_point_offset / 4")};
                let zero_point_vec = ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_offset % 4];`:`let zero_point_value = ${E.getByIndices("scale_indices")};`:`let zero_point_value = ${l?n?"i32":"u32":I.type.value}(0);`};
      // Compute and write output
      ${C.setByOffset("global_idx",`${C.type.value}(x_value - zero_point_value) * scale_value`)};
      }`};return{name:"DequantizeLinear",shaderCache:{hint:t.cacheKey,inputDependencies:E?["rank","rank","rank"]:["rank","rank"]},getShaderSource:D,getRunData:()=>({outputs:[{dims:a,dataType:s}],dispatchGroup:{x:Math.ceil(u/$/64),y:1,z:1},programUniforms:N})}},yp=(e,t)=>{mp(e.inputs,t),e.compute(gp(e.inputs,t))},_p=e=>he({axis:e.axis,blockSize:e.blockSize})}),wp,bp,$p,Jm=q(()=>{Pe(),te(),ne(),wp=(e,t,r)=>{let i=e===t,n=e<t&&r<0,a=e>t&&r>0;if(i||n||a)throw new Error("Range these inputs' contents are invalid.")},bp=(e,t,r,i)=>{let n=Math.abs(Math.ceil((t-e)/r)),a=[n],s=n,u=[{type:12,data:s},{type:i,data:e},{type:i,data:r},...Y(a)],l=d=>{let h=K("output",i,a.length),c=h.type.value,m=[{name:"outputSize",type:"u32"},{name:"start",type:c},{name:"delta",type:c}];return`
        ${d.registerUniforms(m).declareVariables(h)}
        ${d.mainStart()}
        ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        output[global_idx] = uniforms.start + ${c}(global_idx) * uniforms.delta;
      }`};return{name:"Range",shaderCache:{hint:`${i}`},getShaderSource:l,getRunData:()=>({outputs:[{dims:a,dataType:i}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:u})}},$p=e=>{let t=0,r=0,i=0;e.inputs[0].dataType===6?(t=e.inputs[0].getInt32Array()[0],r=e.inputs[1].getInt32Array()[0],i=e.inputs[2].getInt32Array()[0]):e.inputs[0].dataType===1&&(t=e.inputs[0].getFloat32Array()[0],r=e.inputs[1].getFloat32Array()[0],i=e.inputs[2].getFloat32Array()[0]),me.webgpu.validateInputContent&&wp(t,r,i),e.compute(bp(t,r,i,e.inputs[0].dataType),{inputs:[]})}}),vp,xp,Tp,Sp,eg=q(()=>{te(),re(),xe(),ne(),vp=(e,t,r,i)=>{if(e!=="none"&&i!=="i32"&&i!=="u32"&&i!=="f32")throw new Error(`Input ${i} is not supported with reduction ${e}.`);let n=`{
                var oldValue = 0;
                loop {
                  let newValueF32 =`,a=`;
                  let newValue = bitcast<i32>(newValueF32);
                  let res = atomicCompareExchangeWeak(&${t}, oldValue, newValue);
                  if res.exchanged {
                    break;
                  }
                  oldValue = res.old_value;
                }
              }`;switch(e){case"none":return`${t}=${r};`;case"add":return i==="i32"||i==="u32"?`atomicAdd(&${t}, bitcast<${i}>(${r}));`:`
              ${n}bitcast<${i}>(oldValue) + (${r})${a}`;case"max":return i==="i32"||i==="u32"?`atomicMax(&${t}, bitcast<${i}>(${r}));`:`
                ${n}max(bitcast<f32>(oldValue), (${r}))${a}`;case"min":return i==="i32"||i==="u32"?`atomicMin(&${t}, bitcast<${i}>(${r}));`:`${n}min(bitcast<${i}>(oldValue), (${r}))${a}`;case"mul":return`${n}(bitcast<${i}>(oldValue) * (${r}))${a}`;default:throw new Error(`Reduction ${e} is not supported.`)}},xp=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r,a=1,s=Math.ceil(O.sizeToDimension(i,i.length-1)/a),u=i[i.length-1],l=O.sizeFromDimension(r,u),d=[{type:12,data:s},{type:12,data:u},{type:12,data:l},...Y(e[1].dims,e[2].dims,n)],h=c=>{let m=R("indices",e[1].dataType,e[1].dims.length),y=R("updates",e[2].dataType,e[2].dims.length,a),_=t.reduction!=="none"&&t.reduction!==""?Cs("output",e[0].dataType,n.length):K("output",e[0].dataType,n.length,a);return`
      ${c.registerUniform("output_size","u32").registerUniform("last_index_dimension","u32").registerUniform("num_updates_elements","u32").declareVariables(m,y,_)}
      ${c.mainStart()}
        ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
  var data_offset = 0u;
  let indices_start = uniforms.last_index_dimension * global_idx;
  let indices_end = indices_start + uniforms.last_index_dimension;
  for (var i = indices_start; i < indices_end; i++) {
    var index = i32(indices[i].x);
    ${e[0].dims.length===1?`
    let element_count_dim = uniforms.output_strides;
    let dim_value = uniforms.output_shape;`:`
    let element_count_dim = uniforms.output_strides[i - indices_start];
    let dim_value = uniforms.output_shape[i - indices_start];`}
    if (index >= 0) {
      if (index >= i32(dim_value)) {
        index = i32(dim_value - 1);
      }
    } else {
      if (index < -i32(dim_value)) {
        index = 0;
      } else {
        index += i32(dim_value);
      }
    }
    data_offset += u32((u32(index) * element_count_dim));
  }

  for (var i = 0u; i < uniforms.num_updates_elements; i++) {
    let value = updates[uniforms.num_updates_elements * global_idx + i];
    ${vp(t.reduction,"output[data_offset + i]","value",_.type.value)}
  }

      }`};return{name:"ScatterND",shaderCache:{hint:`${t.cacheKey}_${t.reduction}`,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:n,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:d}),getShaderSource:h}},Tp=e=>he({reduction:e.reduction}),Sp=(e,t)=>{e.compute(xp(e.inputs,t),{inputs:[e.inputs[1],e.inputs[2]],outputs:[]})}}),kp,Ip,Ep,On,zp,Cp,Ap,Op,Mp,Bp,Rp,Np,Mn,Dp,Pp,Up,qp,Lp,Wp,Vp,tg=q(()=>{te(),re(),xe(),ne(),kp=(e,t)=>{if(e.every(r=>r>0||(()=>{throw new Error("Resize requires scales input values to be positive")})),e.length>0){if(t.mode==="linear"){if(!(e.length===2||e.length===3||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1||e.length===5&&e[0]===1&&e[1]===1))throw new Error(`For linear mode, Resize requires scales to be 2D, 3D, 4D with either two outermost or one innermost and
            one outermost scale values equal to 1, or 5D with two outermost scale values equal to 1`)}else if(t.mode==="cubic"&&!(e.length===2||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1))throw new Error("Resize requires scales input size to be 2 or 4 for cubic mode")}},Ip=(e,t,r)=>{t.every(n=>n>=0&&n<r||(()=>{throw new Error("Resize requires axes input values to be positive and less than rank")}));let i=new Array(r).fill(1);return t.forEach((n,a)=>i[n]=e[a]),i},Ep=(e,t,r,i,n,a)=>{let[s,u,l]=r>10?[1,2,3]:[-1,e.length>1?1:-1,-1],d=e[0].dims.length;if(s>0&&e.length>s&&e[s].dims.length>0)e[s].getFloat32Array().forEach(h=>a.push(h));else if(t.coordinateTransformMode==="tf_crop_and_resize")throw new Error("Resize requires RoI input to be specified when coordinateTransformMode is tfCropAndResize");if(u>0&&e.length>u&&e[u].dims.length===1&&e[u].dims[0]>0){if(e[u].getFloat32Array().forEach(h=>i.push(h)),i.length!==0&&i.length!==d&&r>=18&&i.length!==t.axes.length)throw new Error("Resize requires scales input size to be same as input rank or axes size for opset 18 and up");kp(i,t),t.axes.length>0&&Ip(i,t.axes,d).forEach((h,c)=>i[c]=h)}if(l>0&&e.length>l&&e[l].dims.length===1&&e[l].dims[0]>0&&(e[l].getBigInt64Array().forEach(h=>n.push(Number(h))),n.length!==0&&n.length!==d&&r>=18&&n.length!==t.axes.length))throw new Error("Resize requires sizes input size to be same as input rank or axes size for opset 18 and up");if(t.axes.length>0){if(i.length!==0&&i.length!==t.axes.length)throw new Error('Resize requires "scales" input size to be of axes rank when axes attributes is specified');if(n.length!==0&&n.length!==t.axes.length)throw new Error('Resize requires "sizes" input size to be of rank axes rank when axes attributes is specified')}if(typeof i<"u"&&typeof n<"u"&&i.length>0&&n.length>d)throw new Error("Resize requires only of scales or sizes to be specified")},On=(e,t,r,i)=>`
  // The whole part and the fractional part are calculated separately due to inaccuracy of floating
  // point division. As an example, f32(21) / f32(7) may evaluate to 2.99... instead of 3, causing an
  // offset-by-one error later in floor().
  let big = (${e}) * (${t});
  let whole = ${i}(big / (${r}));
  let fract = ${i}(big % (${r})) / ${i}(${r});
  return whole + fract;
`,zp=(e,t)=>`fn getOriginalCoordinateFromResizedCoordinate(xResized: u32, xScale: f32, lengthResized: u32,
     lengthOriginal: u32, roiStart: f32, roiEnd: f32) -> ${t} { `+(()=>{switch(e){case"asymmetric":return`
          if (xScale < 1.0 || floor(xScale) != xScale) {
            return ${t}(xResized) / ${t}(xScale);
          } else {
            ${On("xResized","lengthOriginal","lengthResized",t)}
          }
        `;case"pytorch_half_pixel":return`if (lengthResized > 1) {
                    return (${t}(xResized) + 0.5) / ${t}(xScale) - 0.5;
                  } else {
                    return 0.0;
                  }`;case"tf_half_pixel_for_nn":return`return (${t}(xResized) + 0.5) / ${t}(xScale);`;case"align_corners":return`if (lengthResized == 1) {
                    return 0.0;
                  } else {
                    ${On("xResized","lengthOriginal - 1","lengthResized - 1",t)}
                  }`;case"tf_crop_and_resize":return`if (lengthResized > 1) {
                    return ${t}(roiStart) * ${t}(lengthOriginal - 1) +
                        (${t}(xResized) * ${t}(roiEnd - roiStart) * ${t}(lengthOriginal - 1)) /
                        ${t}(lengthResized - 1);
                  } else {
                    return 0.5 * ${t}(roiStart + roiEnd) * ${t}(lengthOriginal - 1);
                  }`;case"half_pixel_symmetric":return`const outputWidth = ${t}xScale * ${t}(lengthResized);
                  const adjustment = ${t}(lengthResized) / outputWidth;
                  const center = ${t}(lengthOriginal) / 2;
                  const offset = center * (1 - adjustment);
                  return offset + ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;case"half_pixel":return`return ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;default:throw new Error(`Coordinate transform mode ${e} is not supported`)}})()+"}",Cp=(e,t,r)=>`fn getNearestPixelFromOriginal(xOriginal: ${r}, isDownSample: bool) -> ${r} {`+(()=>{switch(e){case"round_prefer_ceil":return"if (fract(xOriginal) == 0.5) {             return ceil(xOriginal);           } else {             return round(xOriginal);           }";case"floor":return"return floor(xOriginal);";case"ceil":return"return ceil(xOriginal);";case"round_prefer_floor":return"if (fract(xOriginal) == 0.5) {                     return floor(xOriginal);                   } else {                     return round(xOriginal);                   }";case"simple":default:if(t<11)return"if (isDownSample)                     {                       return ceil(xOriginal);                     } else {                       return xOriginal;                     }";throw new Error(`Nearest mode ${e} is not supported`)}})()+"}",Ap=(e,t,r)=>{let i=new Array(r).fill(0).concat(new Array(r).fill(1)),n=e.length===0?i:e.slice();return t.length>0?(t.forEach((a,s)=>{i[a]=n[s],i[s+r]=n[t.length+s]}),i):n},Op=(e,t,r,i)=>{let n=[];if(r.length>0)if(i.length>0){if(e.forEach(a=>n.push(a)),Math.max(...i)>e.length)throw new Error("axes is out of bound");i.forEach((a,s)=>n[a]=r[s])}else r.forEach(a=>n.push(a));else{if(t.length===0)throw new Error("Resize requires either scales or sizes.");n=e.map((a,s)=>Math.round(a*t[s]))}return n},Mp=(e,t,r)=>{let i=(()=>{switch(r.keepAspectRatioPolicy){case"not_larger":return r.axes.length>0?Math.min(...r.axes.map(a=>t[a]),Number.MAX_VALUE):Math.min(...t,Number.MAX_VALUE);case"not_smaller":return r.axes.length>0?Math.max(...r.axes.map(a=>t[a]),Number.MIN_VALUE):Math.max(...t,Number.MIN_VALUE);default:throw new Error(`Keep aspect ratio policy ${r.keepAspectRatioPolicy} is not supported`)}})();t.fill(1,0,t.length);let n=e.slice();return r.axes.length>0?(r.axes.forEach(a=>t[a]=i),r.axes.forEach(a=>n[a]=Math.round(e[a]*t[a]))):(t.fill(i,0,t.length),n.forEach((a,s)=>n[s]=Math.round(a*t[s]))),n},Bp=(e,t,r,i,n)=>`
    fn calculateOriginalIndicesFromOutputIndices(output_indices: ${e.type.indices}) -> array<${e.type.value}, ${r.length}> {
      var original_indices: array<${e.type.value}, ${r.length}>;
      for (var i:u32 = 0; i < ${r.length}; i++) {
        var output_index = ${e.indicesGet("output_indices","i")};
        var scale = ${Z("uniforms.scales","i",i)};
        var roi_low = ${Z("uniforms.roi","i",n)};
        var roi_hi = ${Z("uniforms.roi",`i + ${t.length}`,n)};
        if (scale == 1.0) {
          original_indices[i] = ${e.type.value}(output_index);
        } else {
          var input_shape_i = ${Z("uniforms.input_shape","i",t.length)};
          var output_shape_i = ${Z("uniforms.output_shape","i",r.length)};
          original_indices[i] = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                           input_shape_i, roi_low, roi_hi);
        }
      }
      return original_indices;
    }`,Rp=(e,t,r,i,n,a,s)=>`
    fn calculateInputIndicesFromOutputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
      var input_indices: ${e.type.indices};
      for (var i:u32 = 0; i < ${i.length}; i++) {
        var output_index = ${t.indicesGet("output_indices","i")};
        var input_index: u32;
        var scale = ${Z("uniforms.scales","i",n)};
        if (scale == 1.0) {
          input_index = output_index;
        } else {
          var roi_low = ${Z("uniforms.roi","i",a)};
          var roi_hi = ${Z("uniforms.roi",`i + ${r.length}`,a)};
          var input_shape_i = ${Z("uniforms.input_shape","i",r.length)};
          var output_shape_i = ${Z("uniforms.output_shape","i",i.length)};
          var original_idx = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                        input_shape_i, roi_low, roi_hi);
          if (!${s} || (original_idx >= 0 && original_idx < ${t.type.value}(input_shape_i))) {
            if (original_idx < 0) {
              input_index = 0;
            } else if (original_idx > ${t.type.value}(input_shape_i - 1)) {
              input_index = input_shape_i - 1;
            } else {
              input_index = u32(getNearestPixelFromOriginal(original_idx, scale < 1));
            }
          } else {
            input_index = u32(original_idx);
          }
        }
        ${e.indicesSet("input_indices","i","input_index")}
      }
      return input_indices;
    }`,Np=(e,t)=>`
    fn checkInputIndices(input_indices: ${e.type.indices}) -> bool {
      for (var i:u32 = 0; i < ${t.length}; i++) {
        var input_index = ${e.indicesGet("input_indices","i")};
        if (input_index < 0 || input_index >= ${Z("uniforms.input_shape","i",t.length)}) {
          return false;
        }
      }
      return true;
    }`,Mn=(e,t,r,i)=>e.rank>i?`
    ${e.indicesSet("input_indices",t,"channel")};
    ${e.indicesSet("input_indices",r,"batch")};
`:"",Dp=(e,t,r,i,n)=>{let[a,s,u,l]=r.length===2?[-1,0,1,-1]:[0,2,3,1],d=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, row: u32, col: u32) -> ${d} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",s,`max(0, min(row, ${r[s]} - 1))`)};
      ${e.indicesSet("input_indices",u,`max(0, min(col, ${r[u]} - 1))`)};
      ${Mn(e,l,a,2)}
      return ${e.getByIndices("input_indices")};
    }

    fn bilinearInterpolation(output_indices: ${t.type.indices}) -> ${d} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var row:${d} = originalIndices[${s}];
      var col:${d} = originalIndices[${u}];
      ${i?`if (row < 0 || row > (${r[s]} - 1) || col < 0 || col > (${r[u]} - 1)) {
        return ${n};
      }`:""};
      row = max(0, min(row, ${r[s]} - 1));
      col = max(0, min(col, ${r[u]} - 1));
      var row1: u32 = u32(row);
      var col1: u32 = u32(col);
      var row2: u32 = u32(row + 1);
      var col2: u32 = u32(col + 1);
      var channel: u32 = ${r.length>2?`u32(originalIndices[${l}])`:"0"};
      var batch: u32 =  ${r.length>2?`u32(originalIndices[${a}])`:"0"};
      var x11: ${d} = getInputValue(batch, channel, row1, col1);
      var x12: ${d} = getInputValue(batch, channel, row1, col2);
      var x21: ${d} = getInputValue(batch, channel, row2, col1);
      var x22: ${d} = getInputValue(batch, channel, row2, col2);
      var dx1: ${d} = abs(row - ${d}(row1));
      var dx2: ${d} = abs(${d}(row2) - row);
      var dy1: ${d} = abs(col - ${d}(col1));
      var dy2: ${d} = abs(${d}(col2) - col);
      if (row1 == row2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (col1 == col2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      return (x11 * dx2 * dy2 + x12 * dx2 * dy1 + x21 * dx1 * dy2 + x22 * dx1 * dy1);
    }`},Pp=(e,t,r,i,n,a,s,u,l,d)=>{let h=r.length===2,[c,m]=h?[0,1]:[2,3],y=e.type.value,_=w=>{let T=w===c?"row":"col";return`
      fn ${T}CubicInterpolation(input_indices: ${e.type.indices}, output_indices: ${t.type.indices}) -> ${y} {
        var output_index = ${t.indicesGet("output_indices",w)};
        var originalIdx: ${y} = getOriginalCoordinateFromResizedCoordinate(output_index, ${n[w]},
        ${i[w]}, ${r[w]}, ${a[w]}, ${a[w]} + ${r.length});
        var fractOriginalIdx: ${y} = originalIdx - floor(originalIdx);
        var coefs = getCubicInterpolationCoefs(fractOriginalIdx);

        if (${u} && (originalIdx < 0 || originalIdx > (${r[w]} - 1))) {
          return ${l};
        }
        var data: array<${y}, 4> = array<${y}, 4>(0.0, 0.0, 0.0, 0.0);
        for (var i: i32 = -1; i < 3; i++) {
          var ${T}: ${y} = originalIdx + ${y}(i);
          if (${T} < 0 || ${T} >= ${r[w]}) {
            ${d?`coefs[i + 1] = 0.0;
                        continue;`:u?`return ${l};`:`${T} = max(0, min(${T}, ${r[w]} - 1));`};
          }
        var input_indices_copy: ${e.type.indices} = input_indices;
          ${e.indicesSet("input_indices_copy",w,`u32(${T})`)};
          data[i + 1] = ${w===c?e.getByIndices("input_indices_copy"):"rowCubicInterpolation(input_indices_copy, output_indices)"};
        }
        return cubicInterpolation1D(data, coefs);
      }`};return`
    ${_(c)};
    ${_(m)};
  fn getCubicInterpolationCoefs(s: ${y}) -> array<${y}, 4> {
    var absS = abs(s);
    var coeffs: array<${y}, 4> = array<${y}, 4>(0.0, 0.0, 0.0, 0.0);
    var oneMinusAbsS: ${y} = 1.0 - absS;
    var twoMinusAbsS: ${y} = 2.0 - absS;
    var onePlusAbsS: ${y} = 1.0 + absS;
    coeffs[0] = ((${s} * onePlusAbsS - 5 * ${s}) * onePlusAbsS + 8 * ${s}) * onePlusAbsS - 4 * ${s};
    coeffs[1] = ((${s} + 2) * absS - (${s} + 3)) * absS * absS + 1;
    coeffs[2] = ((${s} + 2) * oneMinusAbsS - (${s} + 3)) * oneMinusAbsS * oneMinusAbsS + 1;
    coeffs[3] = ((${s} * twoMinusAbsS - 5 * ${s}) * twoMinusAbsS + 8 * ${s}) * twoMinusAbsS - 4 * ${s};
    return coeffs;
  }

  fn cubicInterpolation1D(x: array<${y}, 4>, coefs: array<${y}, 4>) -> ${y} {
    var coefsSum: ${y} = coefs[0] + coefs[1] + coefs[2] + coefs[3];
    return (x[0] * coefs[0] + x[1] * coefs[1]+ x[2] * coefs[2]+ x[3] * coefs[3]) / coefsSum;
  }

  fn bicubicInterpolation(output_indices: ${t.type.indices}) -> ${y} {
    var input_indices: ${e.type.indices} = output_indices;
    return colCubicInterpolation(input_indices, output_indices);
  }
    `},Up=(e,t,r,i,n)=>{let[a,s,u,l,d]=r.length===3?[-1,0,1,2,-1]:[0,2,3,4,1],h=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, depth:u32, height: u32, width: u32) -> ${h} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",s,`max(0, min(depth, ${r[s]} - 1))`)};
      ${e.indicesSet("input_indices",u,`max(0, min(height, ${r[u]} - 1))`)};
      ${e.indicesSet("input_indices",l,`max(0, min(width, ${r[l]} - 1))`)};
      ${Mn(e,d,a,3)}
      return ${e.getByIndices("input_indices")};
    }

    fn trilinearInterpolation(output_indices: ${t.type.indices}) -> ${h} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var depth:${h} = originalIndices[${s}];
      var height:${h} = originalIndices[${u}];
      var width:${h} = originalIndices[${l}];
      ${i?`if (depth < 0 || depth > (${r[s]} - 1) || height < 0 || height > (${r[u]} - 1) || width < 0 || (width > ${r[l]} - 1)) {
      return ${n};
        }`:""};

    depth = max(0, min(depth, ${r[s]} - 1));
      height = max(0, min(height, ${r[u]} - 1));
      width = max(0, min(width, ${r[l]} - 1));
      var depth1: u32 = u32(depth);
      var height1: u32 = u32(height);
      var width1: u32 = u32(width);
      var depth2: u32 = u32(depth + 1);
      var height2: u32 = u32(height + 1);
      var width2: u32 = u32(width + 1);
      var channel: u32 = ${r.length>3?`u32(originalIndices[${d}])`:"0"};
      var batch: u32 =  ${r.length>3?`u32(originalIndices[${a}])`:"0"};

      var x111: ${h} = getInputValue(batch, channel, depth1, height1, width1);
      var x112: ${h} = getInputValue(batch, channel, depth1, height1, width2);
      var x121: ${h} = getInputValue(batch, channel, depth1, height2, width1);
      var x122: ${h} = getInputValue(batch, channel, depth1, height2, width2);
      var x211: ${h} = getInputValue(batch, channel, depth2, height1, width1);
      var x212: ${h} = getInputValue(batch, channel, depth2, height1, width2);
      var x221: ${h} = getInputValue(batch, channel, depth2, height2, width1);
      var x222: ${h} = getInputValue(batch, channel, depth2, height2, width2);
      var dx1: ${h} = abs(depth - ${h}(depth1));
      var dx2: ${h} = abs(${h}(depth2) - depth);
      var dy1: ${h} = abs(height - ${h}(height1));
      var dy2: ${h} = abs(${h}(height2) - height);
      var dz1: ${h} = abs(width - ${h}(width1));
      var dz2: ${h} = abs(${h}(width2) - width);
      if (depth1 == depth2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (height1 == height2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      if (width1 == width2) {
        dz1 = 0.5;
        dz2 = 0.5;
      }
      return (x111 * dx2 * dy2 * dz2 + x112 * dx2 * dy2 * dz1 + x121 * dx2 * dy1 *dz2 + x122 * dx2 * dy1 * dz1 +
              x211 * dx1 * dy2 * dz2 + x212 * dx1 * dy2 * dz1 + x221 * dx1 * dy1 *dz2 + x222 * dx1 * dy1 * dz1);
    }`},qp=(e,t,r,i,n,a)=>{let s=e.dims,u=Ap(a,t.axes,s.length),l=Op(s,i,n,t.axes),d=i.slice();i.length===0&&(d=s.map((b,I)=>b===0?1:l[I]/b),t.keepAspectRatioPolicy!=="stretch"&&(l=Mp(s,d,t)));let h=K("output",e.dataType,l.length),c=R("input",e.dataType,s.length),m=O.size(l),y=s.length===l.length&&s.every((b,I)=>b===l[I]),_=t.coordinateTransformMode==="tf_crop_and_resize",w=t.extrapolationValue,T=c.type.value,$=b=>`
      ${y?"":`
      ${zp(t.coordinateTransformMode,T)};
      ${(()=>{switch(t.mode){case"nearest":return`
              ${Np(c,s)};
              ${Cp(t.nearestMode,r,T)};
              ${Rp(c,h,s,l,d.length,u.length,_)};
              `;case"linear":return`
              ${Bp(h,s,l,d.length,u.length)};
              ${(()=>{if(s.length===2||s.length===4)return`${Dp(c,h,s,_,w)}`;if(s.length===3||s.length===5)return`${Up(c,h,s,_,w)}`;throw Error("Linear mode only supports input dims 2, 3, 4 and 5 are supported in linear mode.")})()};
            `;case"cubic":return`
            ${(()=>{if(s.length===2||s.length===4)return`${Pp(c,h,s,l,d,u,t.cubicCoeffA,_,t.extrapolationValue,t.excludeOutside)}`;throw Error("Cubic mode only supports input dims 2 and 4 are supported in linear mode.")})()};
            `;default:throw Error("Invalid resize mode")}})()};
      `}
      ${b.registerUniform("output_size","u32").registerUniform("scales","f32",d.length).registerUniform("roi","f32",u.length).declareVariables(c,h)}
      ${b.mainStart()}
        ${b.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
        ${y?"output[global_idx] = input[global_idx];":`
        let output_indices = ${h.offsetToIndices("global_idx")};
        var input_indices: ${c.type.indices};
        ${(()=>{switch(t.mode){case"nearest":return`input_indices = calculateInputIndicesFromOutputIndices(output_indices);
                if (checkInputIndices(input_indices)) {
                  output[global_idx] = ${c.getByIndices("input_indices")};
                } else {
                  output[global_idx] = ${t.extrapolationValue};
                }`;case"linear":return`output[global_idx] = ${s.length===2||s.length===4?"bilinearInterpolation":"trilinearInterpolation"}(output_indices);`;case"cubic":return"output[global_idx] = bicubicInterpolation(output_indices);";default:throw Error(`Unsupported resize mode: ${t.mode}`)}})()};
`}
      }`;return{name:"Resize",shaderCache:{hint:`${t.cacheKey}|${r}|${d.length>0?t.mode==="cubic"?d:d.length:""}|${n.length>0?n:""}|${u.length>0?u:""}|${y}|${t.mode==="nearest"?s.length:s}`,inputDependencies:["rank"]},getShaderSource:$,getRunData:()=>({outputs:[{dims:l,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(m/64)},programUniforms:[{type:12,data:m},{type:1,data:d},{type:1,data:u},...Y(s,l)]})}},Lp=e=>{let t=e.customDataBuffer;return new Uint32Array(t,t.byteOffset,1)[0]},Wp=(e,t)=>{let r=[],i=[],n=[],a=Lp(e);if(t.antialias!==0)throw Error("Only default value (0) for Antialias attribute is supported");Ep(e.inputs,t,a,r,i,n),e.compute(qp(e.inputs[0],t,a,r,i,n),{inputs:[0]})},Vp=e=>{let t=e.antialias,r=e.axes,i=e.coordinateTransformMode,n=e.cubicCoeffA,a=e.excludeOutside!==0,s=e.extrapolationValue,u=e.keepAspectRatioPolicy,l=e.mode,d=e.nearestMode===""?"simple":e.nearestMode;return he({antialias:t,axes:r,coordinateTransformMode:i,cubicCoeffA:n,excludeOutside:a,extrapolationValue:s,keepAspectRatioPolicy:u,mode:l,nearestMode:d})}}),Gp,Hp,Fp,rg=q(()=>{te(),re(),ne(),Gp=e=>{if(!e||e.length<3)throw new Error("layerNorm requires at least 3 inputs.");let t=e[0],r=e[1],i=e[2];if(t.dataType!==r.dataType||t.dataType!==i.dataType)throw new Error("All inputs must have the same data type");if(t.dims.length!==3&&t.dims.length!==2)throw new Error("Input must be 2D or 3D");if(r.dims.length!==3&&r.dims.length!==2)throw new Error("Skip must be 2D or 3D");let n=t.dims[t.dims.length-1],a=t.dims[t.dims.length-2];if(r.dims[r.dims.length-1]!==n)throw new Error("Skip must have the same hidden size as input");if(r.dims[r.dims.length-2]!==a)throw new Error("Skip must have the same sequence length as input");if(i.dims.length!==1)throw new Error("Gamma must be 1D");if(i.dims[i.dims.length-1]!==n)throw new Error("Gamma must have the same hidden size as input");if(e.length>3){let s=e[3];if(s.dims.length!==1)throw new Error("Beta must be 1D");if(s.dims[s.dims.length-1]!==n)throw new Error("Beta must have the same hidden size as input")}if(e.length>4){let s=e[4];if(s.dims.length!==1)throw new Error("Bias must be 1D");if(s.dims[s.dims.length-1]!==n)throw new Error("Bias must have the same hidden size as input")}},Hp=(e,t,r,i)=>{let n=t.simplified,a=e[0].dims,s=O.size(a),u=a,l=s,d=a.slice(-1)[0],h=i?a.slice(0,-1).concat(1):[],c=!n&&e.length>3,m=e.length>4,y=i&&r>1,_=i&&r>2,w=r>3,T=64,$=ve(d),b=[{type:12,data:l},{type:12,data:$},{type:12,data:d},{type:1,data:t.epsilon}],I=E=>{let C=[{name:"output_size",type:"u32"},{name:"components",type:"u32"},{name:"hidden_size",type:"u32"},{name:"epsilon",type:"f32"}],A=[R("x",e[0].dataType,e[0].dims,$),R("skip",e[1].dataType,e[1].dims,$),R("gamma",e[2].dataType,e[2].dims,$)];c&&A.push(R("beta",e[3].dataType,e[3].dims,$)),m&&A.push(R("bias",e[4].dataType,e[4].dims,$)),A.push(K("output",e[0].dataType,u,$)),y&&A.push(K("mean_output",1,h)),_&&A.push(K("inv_std_output",1,h)),w&&A.push(K("input_skip_bias_sum",e[0].dataType,u,$));let x=ke(e[0].dataType),N=ke(1,$);return`

      ${E.registerUniforms(C).declareVariables(...A)}
      var<workgroup> sum_shared : array<${N}, ${T}>;
      var<workgroup> sum_squared_shared : array<${N}, ${T}>;

      ${E.mainStart([T,1,1])}
        let ix = local_id.x;
        let iy = global_id.x / ${T};

        let hidden_size_vectorized: u32 = uniforms.hidden_size / uniforms.components;
        var stride = hidden_size_vectorized / ${T};
        let offset = ix * stride + iy * hidden_size_vectorized;
        let offset1d = stride * ix;
        if (ix == ${T-1}) {
          stride = hidden_size_vectorized - stride * ix;
        }
        for (var i: u32 = 0; i < stride; i++) {
          let skip_value = skip[offset + i];
          let bias_value = ${m?"bias[offset1d + i]":x+"(0.0)"};
          let input_value = x[offset + i];
          let value = input_value + skip_value + bias_value;
          ${w?"input_skip_bias_sum[offset + i] = value;":""}
          output[offset + i] = value;
          let f32_value = ${Vt(x,$,"value")};
          sum_shared[ix] += f32_value;
          sum_squared_shared[ix] += f32_value * f32_value;
        }
        workgroupBarrier();

        var reduce_size : u32 = ${T};
        for (var curr_size = reduce_size >> 1;  curr_size > 0; curr_size = reduce_size >> 1) {
          reduce_size = curr_size + (reduce_size & 1);
          if (ix < curr_size) {
            sum_shared[ix] += sum_shared[ix + reduce_size];
            sum_squared_shared[ix] += sum_squared_shared[ix + reduce_size];
          }
          workgroupBarrier();
        }

        let sum = sum_shared[0];
        let square_sum = sum_squared_shared[0];
        let mean = ${ot("sum",$)} / f32(uniforms.hidden_size);
        let inv_std_dev = inverseSqrt(${ot("square_sum",$)} / f32(uniforms.hidden_size) ${n?"":"- mean * mean"} + uniforms.epsilon);
        ${y?"mean_output[global_idx] = mean;":""}
        ${_?"inv_std_output[global_idx] = inv_std_dev;":""}

        for (var i: u32 = 0; i < stride; i++) {
          output[offset + i] = (output[offset + i] ${n?"":`- ${x}(mean)`}) *
            ${x}(inv_std_dev) * gamma[offset1d + i]
            ${c?"+ beta[offset1d + i]":""};
        }
      }`},k=[{dims:u,dataType:e[0].dataType}];return r>1&&k.push({dims:h,dataType:1}),r>2&&k.push({dims:h,dataType:1}),r>3&&k.push({dims:a,dataType:e[0].dataType}),{name:"SkipLayerNormalization",shaderCache:{hint:`${$};${y};${_};${w}`,inputDependencies:e.map((E,C)=>"type")},getShaderSource:I,getRunData:()=>({outputs:k,dispatchGroup:{x:Math.ceil(l/d)},programUniforms:b})}},Fp=(e,t)=>{Gp(e.inputs);let r=[0];e.outputCount>1&&r.push(-3),e.outputCount>2&&r.push(-3),e.outputCount>3&&r.push(3),e.compute(Hp(e.inputs,t,e.outputCount,!1),{outputs:r})}}),jp,dr,Kp,Bn,Qp,Zp,Yp,Xp,ig=q(()=>{te(),re(),xe(),ne(),jp=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");if(t.axes.length!==0){if(t.axes.length!==t.starts.length||t.axes.length!==t.ends.length)throw new Error("axes, starts and ends must have the same length")}else if(t.starts.length!==t.ends.length)throw new Error("starts and ends must have the same length");e.slice(1).forEach((r,i)=>{if(e[i+1].dataType!==6&&e[i+1].dataType!==7)throw new Error(`Input ${i} must be an array of int32 or int64`)})},dr=(e,t)=>{let r=[];if(e.length>t)if(e[t].dataType===7)e[t].getBigInt64Array().forEach(i=>r.push(Number(i)));else if(e[t].dataType===6)e[t].getInt32Array().forEach(i=>r.push(Number(i)));else throw new Error(`Input ${t} must be an array of int32 or int64`);return r},Kp=(e,t)=>{if(e.length>1){let r=dr(e,1),i=dr(e,2),n=dr(e,3);return n.length===0&&(n=[...Array(e[0].dims.length).keys()]),he({starts:r,ends:i,axes:n})}else return t},Bn=(e,t,r,i,n)=>{let a=e;return e<0&&(a+=r[i[t]]),n[t]<0?Math.max(0,Math.min(a,r[i[t]]-1)):Math.max(0,Math.min(a,r[i[t]]))},Qp=(e,t,r)=>`fn calculateInputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
          var input_indices: ${e.type.indices};
          var carry = 0u;
          for (var i = ${r.length-1}; i >= 0; i--) {
            let input_shape_i = ${Z("uniforms.input_shape","i",r.length)};
            let steps_i = ${Z("uniforms.steps","i",r.length)};
            let signs_i = ${Z("uniforms.signs","i",r.length)};
            let starts_i = ${Z("uniforms.starts","i",r.length)};
            var output_index = ${t.indicesGet("output_indices","i")};
            var input_index = output_index * steps_i + starts_i + carry;
            carry = input_index / input_shape_i;
            input_index = input_index % input_shape_i;
            if (signs_i < 0) {
              input_index = input_shape_i - input_index - 1u + starts_i;
            }
            ${e.indicesSet("input_indices","i","input_index")};
          }
          return input_indices;
      }`,Zp=(e,t)=>{let r=e[0].dims,i=O.size(r),n=t.axes.length>0?O.normalizeAxes(t.axes,r.length):[...Array(r.length).keys()],a=dr(e,4);a.forEach($=>$!==0||(()=>{throw new Error("step cannot be 0")})),a.length===0&&(a=Array(n.length).fill(1));let s=t.starts.map(($,b)=>Bn($,b,r,n,a)),u=t.ends.map(($,b)=>Bn($,b,r,n,a));if(n.length!==s.length||n.length!==u.length)throw new Error("start, ends and axes should have the same number of elements");if(n.length!==r.length)for(let $=0;$<r.length;++$)n.includes($)||(s.splice($,0,0),u.splice($,0,r[$]),a.splice($,0,1));let l=a.map($=>Math.sign($));a.forEach(($,b,I)=>{if($<0){let k=(u[b]-s[b])/$,E=s[b],C=E+k*a[b];s[b]=C,u[b]=E,I[b]=-$}});let d=r.slice(0);n.forEach(($,b)=>{d[$]=Math.ceil((u[$]-s[$])/a[$])});let h={dims:d,dataType:e[0].dataType},c=K("output",e[0].dataType,d.length),m=R("input",e[0].dataType,e[0].dims.length),y=O.size(d),_=[{name:"outputSize",type:"u32"},{name:"starts",type:"u32",length:s.length},{name:"signs",type:"i32",length:l.length},{name:"steps",type:"u32",length:a.length}],w=[{type:12,data:y},{type:12,data:s},{type:6,data:l},{type:12,data:a},...Y(e[0].dims,d)],T=$=>`
      ${$.registerUniforms(_).declareVariables(m,c)}
        ${Qp(m,c,r)}
        ${$.mainStart()}
          ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
          let output_indices = ${c.offsetToIndices("global_idx")};
          let input_indices = calculateInputIndices(output_indices);
          ${c.setByOffset("global_idx",m.getByIndices("input_indices"))}
      }`;return{name:"Slice",shaderCache:{hint:`${l.length}_${s.length}_${a.length}`,inputDependencies:["rank"]},getShaderSource:T,getRunData:()=>({outputs:[h],dispatchGroup:{x:Math.ceil(i/64)},programUniforms:w})}},Yp=(e,t)=>{jp(e.inputs,t);let r=Kp(e.inputs,t);e.compute(Zp(e.inputs,r),{inputs:[0]})},Xp=e=>{let t=e.starts,r=e.ends,i=e.axes;return he({starts:t,ends:r,axes:i})}}),Jp,ec,tc,rc,ng=q(()=>{te(),re(),xe(),ut(),ne(),Jp=e=>{if(!e||e.length!==1)throw new Error("Softmax op requires 1 input.")},ec=(e,t)=>{let r=e.inputs[0],i=r.dims,n=O.size(i),a=i.length,s=O.normalizeAxis(t.axis,a),u=s<i.length-1,l,d=[];u?(d=Array.from({length:a},(A,x)=>x),d[s]=a-1,d[a-1]=s,l=e.compute(Re(r,d),{inputs:[r],outputs:[-1]})[0]):l=r;let h=l.dims,c=h[a-1],m=n/c,y=ve(c),_=c/y,w=64;m===1&&(w=256);let T=(A,x)=>x===4?`max(max(${A}.x, ${A}.y), max(${A}.z, ${A}.w))`:x===2?`max(${A}.x, ${A}.y)`:x===3?`max(max(${A}.x, ${A}.y), ${A}.z)`:A,$=R("x",l.dataType,l.dims,y),b=K("result",l.dataType,l.dims,y),I=$.type.value,k=ke(l.dataType)==="f32"?`var threadMax = ${I}(-3.4028234663852886e+38f);`:`var threadMax = ${I}(-65504.0h);`,E=A=>`
      var<workgroup> rowMaxShared : ${I};
      var<workgroup> rowSumShared : ${I};
      var<workgroup> threadShared : array<${I}, ${w}>;

      fn getValue(row: i32, col: i32, row_stride: i32) -> ${I} {
        let index = row * row_stride + col;
        return x[index];
      }

      fn setValue(row: i32, col: i32, row_stride: i32, value: ${I}) {
        let index = row * row_stride + col;
        result[index] = value;
      }
      ${A.registerUniform("packedCols","i32").declareVariables($,b)}
      ${A.mainStart(w)}
        let gindex = i32(global_idx);
        let lindex = i32(local_idx);
        const wg = ${w};
        let row = gindex / wg;
        let cols = uniforms.packedCols;
        let row_stride : i32 = uniforms.packedCols;

        // find the rows max
        ${k}
        for (var col = lindex; col < cols; col += wg) {
          let value = getValue(row, col, row_stride);
          threadMax = max(threadMax, value);
        }
        if (lindex < cols) {
          threadShared[lindex] = threadMax;
        }
        workgroupBarrier();

        var reduceSize = min(cols, wg);
        for (var currSize = reduceSize >> 1;  currSize > 0; currSize = reduceSize >> 1) {
          reduceSize = currSize + (reduceSize & 1);
          if (lindex < currSize) {
            threadShared[lindex] = max(threadShared[lindex], threadShared[lindex + reduceSize]);
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowMaxShared = ${I}(${T("threadShared[0]",y)});
        }
        workgroupBarrier();

        // find the rows sum
        var threadSum = ${I}(0.0);
        for (var col = lindex; col < cols; col += wg) {
          let subExp = exp(getValue(row, col, row_stride) - rowMaxShared);
          threadSum += subExp;
        }
        threadShared[lindex] = threadSum;
        workgroupBarrier();

        for (var currSize = wg >> 1;  currSize > 0; currSize = currSize >> 1) {
          if (lindex < currSize) {
            threadShared[lindex] = threadShared[lindex] + threadShared[lindex + currSize];
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowSumShared = ${I}(${ot("threadShared[0]",y)});
        }
        workgroupBarrier();

        // calculate final value for each element in the row
        for (var col = lindex; col < cols; col += wg) {
          var value = exp(getValue(row, col, row_stride) - rowMaxShared) / rowSumShared;
          // max operation protects against NaN since all values should be >=0
          value = max(value, ${I}(0.0));
          setValue(row, col, row_stride, value);
        }
      }`,C=e.compute({name:"Softmax",shaderCache:{hint:`${y};${w}`,inputDependencies:["type"]},getRunData:()=>({outputs:[{dims:h,dataType:l.dataType}],dispatchGroup:{x:m},programUniforms:[{type:6,data:_}]}),getShaderSource:E},{inputs:[l],outputs:[u?-1:0]})[0];u&&e.compute(Re(C,d),{inputs:[C]})},tc=(e,t)=>{Jp(e.inputs),ec(e,t)},rc=e=>he({axis:e.axis})}),Rn,ic,nc,ac,sc,ag=q(()=>{te(),re(),ne(),Rn=e=>Array.from(e.getBigInt64Array(),Number),ic=e=>{if(!e||e.length!==2)throw new Error("Tile requires 2 inputs.");if(e[0].dataType!==1&&e[0].dataType!==10&&e[0].dataType!==6&&e[0].dataType!==12)throw new Error("Tile only support float, float16, int32, and uint32 data types");if(e[1].dataType!==7)throw new Error("Tile `repeats` input should be of int64 data type");if(e[1].dims.length!==1)throw new Error("Tile `repeats` input should be 1-D");if(Rn(e[1]).length!==e[0].dims.length)throw new Error("Tile `repeats` input should have same number of elements as rank of input data tensor")},nc=(e,t)=>{let r=[];for(let i=0;i<e.length;++i)r.push(e[i]*t[i]);return r},ac=(e,t)=>{let r=e[0].dims,i=t??Rn(e[1]),n=nc(r,i),a=O.size(n),s=e[0].dataType,u=R("input",s,r.length),l=K("output",s,n.length),d=h=>`
      const inputShape = ${u.indices(...r)};
      ${h.registerUniform("output_size","u32").declareVariables(u,l)}
      ${h.mainStart()}
      ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let output_indices = ${l.offsetToIndices("global_idx")};
      var input_indices: ${u.type.indices};
      for (var i = 0; i < ${r.length}; i++) {
        let input_dim_i = ${u.indicesGet("uniforms.input_shape","i")};
        let input_dim_value = ${l.indicesGet("output_indices","i")}  % input_dim_i;

        ${u.indicesSet("input_indices","i","input_dim_value")}
      }
      ${l.setByOffset("global_idx",u.getByIndices("input_indices"))}
    }`;return{name:"Tile",shaderCache:{hint:`${i}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:n,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:[{type:12,data:a},...Y(e[0].dims,n)]}),getShaderSource:d}},sc=e=>{ic(e.inputs),e.compute(ac(e.inputs),{inputs:[0]})}}),oc,uc,lc,sg=q(()=>{te(),re(),ne(),oc=(e,t,r,i,n)=>{let a=K("output_data",n,r.length,4),s=R("a_data",t[1].dataType,t[1].dims.length,4),u=R("b_data",t[2].dataType,t[2].dims.length,4),l=R("c_data",t[0].dataType,t[0].dims.length,4),d,h=(c,m,y)=>`select(${m}, ${c}, ${y})`;if(!i)d=a.setByOffset("global_idx",h(s.getByOffset("global_idx"),u.getByOffset("global_idx"),l.getByOffset("global_idx")));else{let c=(m,y,_="")=>{let w=`a_data[index_a${y}][component_a${y}]`,T=`b_data[index_b${y}][component_b${y}]`,$=`bool(c_data[index_c${y}] & (0xffu << (component_c${y} * 8)))`;return`
            let output_indices${y} = ${a.offsetToIndices(`global_idx * 4u + ${y}u`)};
            let offset_a${y} = ${s.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let offset_b${y} = ${u.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let offset_c${y} = ${l.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let index_a${y} = offset_a${y} / 4u;
            let index_b${y} = offset_b${y} / 4u;
            let index_c${y} = offset_c${y} / 4u;
            let component_a${y} = offset_a${y} % 4u;
            let component_b${y} = offset_b${y} % 4u;
            let component_c${y} = offset_c${y} % 4u;
            ${m}[${y}] = ${_}(${h(w,T,$)});
          `};n===9?d=`
            var data = vec4<u32>(0);
            ${c("data",0,"u32")}
            ${c("data",1,"u32")}
            ${c("data",2,"u32")}
            ${c("data",3,"u32")}
            output_data[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:d=`
            ${c("output_data[global_idx]",0)}
            ${c("output_data[global_idx]",1)}
            ${c("output_data[global_idx]",2)}
            ${c("output_data[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(l,s,u,a)}
        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${d}
      }`},uc=e=>{let t=e[1].dims,r=e[2].dims,i=e[0].dims,n=e[1].dataType,a=!(O.areEqual(t,r)&&O.areEqual(r,i)),s=t,u=O.size(t);if(a){let d=Lt.calcShape(Lt.calcShape(t,r,!1),i,!1);if(!d)throw new Error("Can't perform where op on the given tensors");s=d,u=O.size(s)}let l=Math.ceil(u/4);return{name:"Where",shaderCache:{inputDependencies:["rank","rank","rank"]},getShaderSource:d=>oc(d,e,s,a,n),getRunData:()=>({outputs:[{dims:s,dataType:n}],dispatchGroup:{x:Math.ceil(u/64/4)},programUniforms:[{type:12,data:l},...Y(i,t,r,s)]})}},lc=e=>{e.compute(uc(e.inputs))}}),dc,og=q(()=>{$m(),Zi(),vm(),xm(),Tm(),Sm(),km(),Am(),Mm(),Bm(),Rm(),Nm(),Dm(),Pm(),Um(),qm(),Lm(),Wm(),Vm(),Gm(),Hm(),Fm(),jm(),Km(),Qm(),vd(),Zm(),Ym(),Xm(),Jm(),eg(),ji(),tg(),Od(),rg(),ig(),ng(),zd(),ag(),ut(),en(),sg(),dc=new Map([["Abs",[Go]],["Acos",[Ho]],["Acosh",[Fo]],["Add",[Mu]],["ArgMax",[zo,Qi]],["ArgMin",[Eo,Qi]],["Asin",[jo]],["Asinh",[Ko]],["Atan",[Qo]],["Atanh",[Zo]],["Attention",[Ro]],["AveragePool",[up,op]],["BatchNormalization",[Uo]],["BiasAdd",[Wo]],["BiasSplitGelu",[Cu]],["Cast",[Xo,Yo]],["Ceil",[tu]],["Clip",[eu]],["Concat",[ju,Ku]],["Conv",[fn,cn]],["ConvTranspose",[$l,_l]],["Cos",[ru]],["Cosh",[iu]],["CumSum",[xl,Tl]],["DepthToSpace",[El,zl]],["DequantizeLinear",[yp,_p]],["Div",[Bu]],["Einsum",[Rl,Nl]],["Elu",[nu,nr]],["Equal",[Ru]],["Erf",[au]],["Exp",[su]],["Expand",[ql]],["FastGelu",[Wl]],["Floor",[ou]],["FusedConv",[fn,cn]],["Gather",[Fl,Hl]],["GatherElements",[id,rd]],["GatherBlockQuantized",[Xl,Jl]],["GatherND",[Kl,Ql]],["Gelu",[uu]],["Gemm",[od,sd]],["GlobalAveragePool",[dp,lp]],["GlobalMaxPool",[fp,hp]],["Greater",[Uu]],["GreaterOrEqual",[Lu]],["GridSample",[gd,yd]],["GroupQueryAttention",[Nd]],["HardSigmoid",[gu,mu]],["InstanceNormalization",[Ud]],["LayerNormalization",[Wd]],["LeakyRelu",[lu,nr]],["Less",[qu]],["LessOrEqual",[Wu]],["Log",[Tu]],["MatMul",[Gd]],["MatMulNBits",[Kd,Qd]],["MaxPool",[pp,cp]],["Mul",[Nu]],["MultiHeadAttention",[$d,wd]],["Neg",[pu]],["Not",[du]],["Pad",[np]],["Pow",[Du]],["QuickGelu",[Iu,nr]],["Range",[$p]],["Reciprocal",[cu]],["ReduceMin",[xo]],["ReduceMean",[_o]],["ReduceMax",[vo]],["ReduceSum",[So]],["ReduceProd",[To]],["ReduceL1",[wo]],["ReduceL2",[bo]],["ReduceLogSum",[Io]],["ReduceLogSumExp",[$o]],["ReduceSumSquare",[ko]],["Relu",[hu]],["Resize",[Wp,Vp]],["RotaryEmbedding",[Ad]],["ScatterND",[Sp,Tp]],["Sigmoid",[fu]],["Sin",[yu]],["Sinh",[_u]],["Slice",[Yp,Xp]],["SkipLayerNormalization",[Fp]],["Split",[Id,Ed]],["Sqrt",[wu]],["Softmax",[tc,rc]],["Sub",[Pu]],["Tan",[bu]],["Tanh",[$u]],["ThresholdedRelu",[xu,nr]],["Tile",[sc]],["Transpose",[Ps,Us]],["Where",[lc]]])}),pc,ug=q(()=>{Pe(),tt(),ne(),pc=class{constructor(e){this.backend=e,this.repo=new Map,this.attributesBound=!1}getArtifact(e){return this.repo.get(e)}setArtifact(e,t){this.repo.set(e,t)}run(e,t,r,i,n){Ke(e.programInfo.name);let a=this.backend.device,s=this.backend.getComputePassEncoder();this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2);let u=[];for(let d of t)u.push({binding:u.length,resource:{buffer:d.buffer}});for(let d of r)u.push({binding:u.length,resource:{buffer:d.buffer}});n&&u.push({binding:u.length,resource:n});let l=a.createBindGroup({layout:e.computePipeline.getBindGroupLayout(0),entries:u,label:e.programInfo.name});if(this.backend.sessionStatus==="capturing"){let d={kernelId:this.backend.currentKernelId,computePipeline:e.computePipeline,bindGroup:l,dispatchGroup:i};this.backend.capturedCommandList.get(this.backend.currentSessionId).push(d)}s.setPipeline(e.computePipeline),s.setBindGroup(0,l),s.dispatchWorkgroups(...i),this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2+1),this.backend.pendingDispatchNumber++,(this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber||this.backend.queryType==="at-passes")&&this.backend.endComputePass(),this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber&&this.backend.flush(),qe(e.programInfo.name)}dispose(){}build(e,t){Ke(e.name);let r=this.backend.device,i=[];[{feature:"shader-f16",extension:"f16"},{feature:"subgroups",extension:"subgroups"}].forEach(d=>{r.features.has(d.feature)&&i.push(`enable ${d.extension};`)});let n=Os(t,this.backend.device.limits),a=e.getShaderSource(n),s=`${i.join(`
`)}
${n.additionalImplementations}
${a}`,u=r.createShaderModule({code:s,label:e.name});de("verbose",()=>`[WebGPU] ${e.name} shader code: ${s}`);let l=r.createComputePipeline({compute:{module:u,entryPoint:"main"},layout:"auto",label:e.name});return qe(e.name),{programInfo:e,computePipeline:l,uniformVariablesInfo:n.variablesInfo}}normalizeDispatchGroupSize(e){let t=typeof e=="number"?e:e.x,r=typeof e=="number"?1:e.y||1,i=typeof e=="number"?1:e.z||1,n=this.backend.device.limits.maxComputeWorkgroupsPerDimension;if(t<=n&&r<=n&&i<=n)return[t,r,i];let a=t*r*i,s=Math.ceil(Math.sqrt(a));if(s>n){if(s=Math.ceil(Math.cbrt(a)),s>n)throw new Error("Total dispatch size exceeds WebGPU maximum.");return[s,s,s]}else return[s,s,1]}}}),cc={};Ut(cc,{WebGpuBackend:()=>gc});var hc,fc,mc,gc,lg=q(()=>{Pe(),te(),tt(),_s(),wm(),og(),ug(),hc=(e,t)=>{if(t.length!==e.length)throw new Error(`inputDependencies length ${t.length} is not equal to inputTensors length ${e.length}.`);let r=[];for(let i=0;i<e.length;++i){let n=e[i].dataType;switch(t[i]){case"none":{r.push("");break}case"type":{r.push(`${n}`);break}case"rank":{let a=e[i].dims.length;r.push(`${n};${a}`);break}case"dims":{let a=e[i].dims.join(",");r.push(`${n};${a}`);break}default:throw new Error(`unsupported input dependency: ${t[i]}`)}}return r.join("|")},fc=(e,t,r)=>{var n,a;let i=e.name;return(n=e.shaderCache)!=null&&n.hint&&(i+="["+e.shaderCache.hint+"]"),i+=":"+r+`:${hc(t,((a=e.shaderCache)==null?void 0:a.inputDependencies)??new Array(t.length).fill("dims"))}`,i},mc=class{constructor(e){e&&(this.architecture=e.architecture,this.vendor=e.vendor)}isArchitecture(e){return this.architecture===e}isVendor(e){return this.vendor===e}},gc=class{constructor(){this.currentSessionId=null,this.currentKernelId=null,this.commandEncoder=null,this.computePassEncoder=null,this.maxDispatchNumber=16,this.pendingDispatchNumber=0,this.pendingKernels=[],this.pendingQueries=new Map,this.sessionStatus="default",this.capturedCommandList=new Map,this.capturedPendingKernels=new Map,this.sessionExternalDataMapping=new Map}get currentKernelCustomData(){if(this.currentKernelId===null)throw new Error("currentKernelCustomData(): currentKernelId is null. (should not happen)");let e=this.kernelCustomData.get(this.currentKernelId);return e||(e={},this.kernelCustomData.set(this.currentKernelId,e)),e}async initialize(e,t){this.env=e;let r=[],i={requiredLimits:{maxComputeWorkgroupStorageSize:t.limits.maxComputeWorkgroupStorageSize,maxComputeWorkgroupsPerDimension:t.limits.maxComputeWorkgroupsPerDimension,maxStorageBufferBindingSize:t.limits.maxStorageBufferBindingSize,maxBufferSize:t.limits.maxBufferSize,maxComputeInvocationsPerWorkgroup:t.limits.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupSizeX:t.limits.maxComputeWorkgroupSizeX,maxComputeWorkgroupSizeY:t.limits.maxComputeWorkgroupSizeY,maxComputeWorkgroupSizeZ:t.limits.maxComputeWorkgroupSizeZ},requiredFeatures:r},n=a=>t.features.has(a)&&r.push(a)&&!0;n("chromium-experimental-timestamp-query-inside-passes")||n("timestamp-query"),n("shader-f16"),n("subgroups"),this.device=await t.requestDevice(i),this.adapterInfo=new mc(t.info||await t.requestAdapterInfo()),this.gpuDataManager=Es(this),this.programManager=new pc(this),this.kernels=new Map,this.kernelPersistentData=new Map,this.kernelCustomData=new Map,Ci(e.logLevel,!!e.debug),this.device.onuncapturederror=a=>{a.error instanceof GPUValidationError&&console.error(`An uncaught WebGPU validation error was raised: ${a.error.message}`)},Object.defineProperty(this.env.webgpu,"device",{value:this.device,writable:!1,enumerable:!0,configurable:!1}),Object.defineProperty(this.env.webgpu,"adapter",{value:t,writable:!1,enumerable:!0,configurable:!1}),this.setQueryType()}dispose(){typeof this.querySet<"u"&&this.querySet.destroy(),this.gpuDataManager.dispose()}getCommandEncoder(){return this.commandEncoder||(this.commandEncoder=this.device.createCommandEncoder()),this.commandEncoder}getComputePassEncoder(){if(!this.computePassEncoder){let e=this.getCommandEncoder(),t={};this.queryType==="at-passes"&&(t.timestampWrites={querySet:this.querySet,beginningOfPassWriteIndex:this.pendingDispatchNumber*2,endOfPassWriteIndex:this.pendingDispatchNumber*2+1}),this.computePassEncoder=e.beginComputePass(t)}return this.computePassEncoder}endComputePass(){this.computePassEncoder&&(this.computePassEncoder.end(),this.computePassEncoder=null)}flush(){if(!this.commandEncoder)return;Ke(),this.endComputePass();let e;this.queryType!=="none"&&(this.commandEncoder.resolveQuerySet(this.querySet,0,this.pendingDispatchNumber*2,this.queryResolveBuffer,0),e=this.device.createBuffer({size:this.pendingDispatchNumber*2*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.pendingQueries.set(e,this.pendingKernels),this.pendingKernels=[],this.commandEncoder.copyBufferToBuffer(this.queryResolveBuffer,0,e,0,this.pendingDispatchNumber*2*8)),this.device.queue.submit([this.commandEncoder.finish()]),this.gpuDataManager.refreshPendingBuffers(),this.commandEncoder=null,this.pendingDispatchNumber=0,this.queryType!=="none"&&e.mapAsync(GPUMapMode.READ).then(()=>{var i;let t=new BigUint64Array(e.getMappedRange()),r=this.pendingQueries.get(e);for(let n=0;n<t.length/2;n++){let a=r[n],s=a.kernelId,u=this.kernels.get(s),l=u.kernelType,d=u.kernelName,h=a.programName,c=a.inputTensorViews,m=a.outputTensorViews,y=t[n*2],_=t[n*2+1];typeof this.queryTimeBase>"u"&&(this.queryTimeBase=y);let w=Number(y-this.queryTimeBase),T=Number(_-this.queryTimeBase);if(!Number.isSafeInteger(w)||!Number.isSafeInteger(T))throw new RangeError("incorrect timestamp range");if((i=this.env.webgpu.profiling)!=null&&i.ondata)this.env.webgpu.profiling.ondata({version:1,inputsMetadata:c.map($=>({dims:$.dims,dataType:et($.dataType)})),outputsMetadata:m.map($=>({dims:$.dims,dataType:et($.dataType)})),kernelId:s,kernelType:l,kernelName:d,programName:h,startTime:w,endTime:T});else{let $="";c.forEach((I,k)=>{$+=`input[${k}]: [${I.dims}] | ${et(I.dataType)}, `});let b="";m.forEach((I,k)=>{b+=`output[${k}]: [${I.dims}] | ${et(I.dataType)}, `}),console.log(`[profiling] kernel "${s}|${l}|${d}|${h}" ${$}${b}start time: ${w} ns, execution time: ${T-w} ns`)}xr("GPU",`${h}::${y}::${_}`)}e.unmap(),this.pendingQueries.delete(e)}),qe()}run(e,t,r,i,n,a){Ke(e.name);let s=[];for(let b=0;b<t.length;++b){let I=t[b].data;if(I===0)continue;let k=this.gpuDataManager.get(I);if(!k)throw new Error(`no GPU data for input: ${I}`);s.push(k)}let{outputs:u,dispatchGroup:l,programUniforms:d}=e.getRunData(t),h=r.length===0?u.map((b,I)=>I):r;if(h.length!==u.length)throw new Error(`Output size ${h.length} must be equal to ${u.length}.`);let c=[],m=[];for(let b=0;b<u.length;++b){if(!Number.isInteger(h[b])||h[b]<-3||h[b]>=a)throw new Error(`Invalid output index: ${h[b]}`);if(h[b]===-3)continue;let I=h[b]===-1,k=h[b]===-2,E=I||k?n(u[b].dataType,u[b].dims):i(h[b],u[b].dataType,u[b].dims);if(c.push(E),E.data===0)continue;let C=this.gpuDataManager.get(E.data);if(!C)throw new Error(`no GPU data for output: ${E.data}`);if(I&&this.temporaryData.push(C),k){let A=this.kernelPersistentData.get(this.currentKernelId);A||(A=[],this.kernelPersistentData.set(this.currentKernelId,A)),A.push(C)}m.push(C)}if(s.length!==t.length||m.length!==c.length){if(m.length===0)return qe(e.name),c;throw new Error(`Program ${e.name} has zero-sized tensor(s) in inputs or outputs. This is not supported now.`)}let y;if(d){let b=0,I=[];d.forEach(A=>{let x=typeof A.data=="number"?[A.data]:A.data;if(x.length===0)return;let N=A.type===10?2:4,D,H;A.type===10?(H=x.length>4?16:x.length>2?8:x.length*N,D=x.length>4?16:N*x.length):(H=x.length<=2?x.length*N:16,D=16),b=Math.ceil(b/H)*H,I.push(b);let G=A.type===10?8:4;b+=x.length>4?Math.ceil(x.length/G)*D:x.length*N});let k=16;b=Math.ceil(b/k)*k;let E=new ArrayBuffer(b);d.forEach((A,x)=>{let N=I[x],D=typeof A.data=="number"?[A.data]:A.data;if(A.type===6)new Int32Array(E,N,D.length).set(D);else if(A.type===12)new Uint32Array(E,N,D.length).set(D);else if(A.type===10)new Uint16Array(E,N,D.length).set(D);else if(A.type===1)new Float32Array(E,N,D.length).set(D);else throw new Error(`Unsupported uniform type: ${et(A.type)}`)});let C=this.gpuDataManager.create(b,GPUBufferUsage.COPY_DST|GPUBufferUsage.UNIFORM);this.device.queue.writeBuffer(C.buffer,0,E,0,b),this.gpuDataManager.release(C.id),y={offset:0,size:b,buffer:C.buffer}}let _=this.programManager.normalizeDispatchGroupSize(l),w=_[1]===1&&_[2]===1,T=fc(e,t,w),$=this.programManager.getArtifact(T);if($||($=this.programManager.build(e,_),this.programManager.setArtifact(T,$),de("info",()=>`[artifact] key: ${T}, programName: ${e.name}`)),d&&$.uniformVariablesInfo){if(d.length!==$.uniformVariablesInfo.length)throw new Error(`Uniform variables count mismatch: expect ${$.uniformVariablesInfo.length}, got ${d.length} in program "${$.programInfo.name}".`);for(let b=0;b<d.length;b++){let I=d[b],k=I.type,E=typeof I.data=="number"?1:I.data.length,[C,A]=$.uniformVariablesInfo[b];if(k!==C||E!==A)throw new Error(`Uniform variable ${b} mismatch: expect type ${C} with size ${A}, got type ${k} with size ${E} in program "${$.programInfo.name}".`)}}if(de("info",()=>`[ProgramManager] run "${e.name}" (key=${T}) with ${_[0]}x${_[1]}x${_[2]}`),this.queryType!=="none"||this.sessionStatus==="capturing"){let b={kernelId:this.currentKernelId,programName:$.programInfo.name,inputTensorViews:t,outputTensorViews:c};this.pendingKernels.push(b),this.sessionStatus==="capturing"&&this.capturedPendingKernels.get(this.currentSessionId).push(b)}return this.programManager.run($,s,m,_,y),qe(e.name),c}upload(e,t){this.gpuDataManager.upload(e,t)}memcpy(e,t){this.gpuDataManager.memcpy(e,t)}async download(e,t){await this.gpuDataManager.download(e,t)}alloc(e){return this.gpuDataManager.create(e).id}free(e){return this.gpuDataManager.release(e)}createKernel(e,t,r,i){let n=dc.get(e);if(!n)throw new Error(`kernel not implemented: ${e}`);let a={kernelType:e,kernelName:i,kernelEntry:n[0],attributes:[n[1],r]};this.kernels.set(t,a)}releaseKernel(e){let t=this.kernelPersistentData.get(e);if(t){for(let r of t)this.gpuDataManager.release(r.id);this.kernelPersistentData.delete(e)}this.kernelCustomData.delete(e),this.kernels.delete(e)}computeKernel(e,t,r){let i=this.kernels.get(e);if(!i)throw new Error(`kernel not created: ${e}`);let n=i.kernelType,a=i.kernelName,s=i.kernelEntry,u=i.attributes;if(this.currentKernelId!==null)throw new Error(`kernel "[${n}] ${a}" is not allowed to be called recursively`);this.currentKernelId=e,u[0]&&(u[1]=u[0](u[1]),u[0]=void 0),de("info",()=>`[WebGPU] Start to run kernel "[${n}] ${a}"...`);let l=this.env.debug;this.temporaryData=[];try{return l&&this.device.pushErrorScope("validation"),s(t,u[1]),0}catch(d){return r.push(Promise.resolve(`[WebGPU] Kernel "[${n}] ${a}" failed. ${d}`)),1}finally{l&&r.push(this.device.popErrorScope().then(d=>d?`GPU validation error for kernel "[${n}] ${a}": ${d.message}`:null));for(let d of this.temporaryData)this.gpuDataManager.release(d.id);this.temporaryData=[],this.currentKernelId=null}}registerBuffer(e,t,r,i){let n=this.sessionExternalDataMapping.get(e);n||(n=new Map,this.sessionExternalDataMapping.set(e,n));let a=n.get(t),s=this.gpuDataManager.registerExternalBuffer(r,i,a);return n.set(t,[s,r]),s}unregisterBuffers(e){let t=this.sessionExternalDataMapping.get(e);t&&(t.forEach(r=>this.gpuDataManager.unregisterExternalBuffer(r[0])),this.sessionExternalDataMapping.delete(e))}getBuffer(e){let t=this.gpuDataManager.get(e);if(!t)throw new Error(`no GPU data for buffer: ${e}`);return t.buffer}createDownloader(e,t,r){return async()=>{let i=await Wi(this,e,t);return Ai(i.buffer,r)}}writeTimestamp(e){this.queryType==="inside-passes"&&this.computePassEncoder.writeTimestamp(this.querySet,e)}setQueryType(){var e;this.queryType="none",(((e=this.env.webgpu.profiling)==null?void 0:e.mode)==="default"||(typeof this.env.trace>"u"?this.env.wasm.trace:this.env.trace))&&(this.device.features.has("chromium-experimental-timestamp-query-inside-passes")?this.queryType="inside-passes":this.device.features.has("timestamp-query")&&(this.queryType="at-passes"),this.queryType!=="none"&&typeof this.querySet>"u"&&(this.querySet=this.device.createQuerySet({type:"timestamp",count:this.maxDispatchNumber*2}),this.queryResolveBuffer=this.device.createBuffer({size:this.maxDispatchNumber*2*8,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.QUERY_RESOLVE})))}captureBegin(){de("info","captureBegin"),this.capturedCommandList.get(this.currentSessionId)||this.capturedCommandList.set(this.currentSessionId,[]),this.capturedPendingKernels.get(this.currentSessionId)||this.capturedPendingKernels.set(this.currentSessionId,[]),this.flush(),this.sessionStatus="capturing"}captureEnd(){de("info","captureEnd"),this.flush(),this.sessionStatus="default"}replay(){de("info","replay"),this.sessionStatus="replaying";let e=this.capturedCommandList.get(this.currentSessionId),t=this.capturedPendingKernels.get(this.currentSessionId),r=e.length;this.pendingKernels=[];for(let i=0;i<r;i++){let n=this.getComputePassEncoder(),a=e[i];this.writeTimestamp(this.pendingDispatchNumber*2),n.setPipeline(a.computePipeline),n.setBindGroup(0,a.bindGroup),n.dispatchWorkgroups(...a.dispatchGroup),this.writeTimestamp(this.pendingDispatchNumber*2+1),this.pendingDispatchNumber++,this.queryType!=="none"&&this.pendingKernels.push(t[i]),(this.pendingDispatchNumber>=this.maxDispatchNumber||this.queryType==="at-passes")&&this.endComputePass(),this.pendingDispatchNumber>=this.maxDispatchNumber&&this.flush()}this.flush(),this.sessionStatus="default"}onCreateSession(){this.gpuDataManager.onCreateSession()}onReleaseSession(e){this.unregisterBuffers(e),this.capturedCommandList.has(e)&&this.capturedCommandList.delete(e),this.capturedPendingKernels.has(e)&&this.capturedPendingKernels.delete(e),this.gpuDataManager.onReleaseSession(e)}onRunStart(e){this.currentSessionId=e,this.setQueryType()}}}),yc={};Ut(yc,{init:()=>wc});var Lr,_c,wc,dg=q(()=>{te(),tt(),re(),_m(),Lr=class jf{constructor(t,r,i,n){this.module=t,this.dataType=r,this.data=i,this.dims=n}getFloat32Array(){if(this.dataType!==1)throw new Error("Invalid data type");let t=O.size(this.dims);return t===0?new Float32Array:new Float32Array(this.module.HEAP8.buffer,this.data,t)}getBigInt64Array(){if(this.dataType!==7)throw new Error("Invalid data type");let t=O.size(this.dims);return t===0?new BigInt64Array:new BigInt64Array(this.module.HEAP8.buffer,this.data,t)}getInt32Array(){if(this.dataType!==6)throw new Error("Invalid data type");let t=O.size(this.dims);return t===0?new Int32Array:new Int32Array(this.module.HEAP8.buffer,this.data,t)}getUint16Array(){if(this.dataType!==10&&this.dataType!==4)throw new Error("Invalid data type");let t=O.size(this.dims);return t===0?new Uint16Array:new Uint16Array(this.module.HEAP8.buffer,this.data,t)}reshape(t){if(O.size(t)!==O.size(this.dims))throw new Error("Invalid new shape");return new jf(this.module,this.dataType,this.data,t)}},_c=class{constructor(e,t,r){this.module=e,this.backend=t,this.customDataOffset=0,this.customDataSize=0,this.adapterInfo=t.adapterInfo;let i=e.PTR_SIZE,n=r/e.PTR_SIZE,a=i===4?"i32":"i64";this.opKernelContext=Number(e.getValue(i*n++,a));let s=Number(e.getValue(i*n++,a));this.outputCount=Number(e.getValue(i*n++,a)),this.customDataOffset=Number(e.getValue(i*n++,"*")),this.customDataSize=Number(e.getValue(i*n++,a));let u=[];for(let l=0;l<s;l++){let d=Number(e.getValue(i*n++,a)),h=Number(e.getValue(i*n++,"*")),c=Number(e.getValue(i*n++,a)),m=[];for(let y=0;y<c;y++)m.push(Number(e.getValue(i*n++,a)));u.push(new Lr(e,d,h,m))}this.inputs=u}get kernelCustomData(){return this.backend.currentKernelCustomData}get customDataBuffer(){return this.module.HEAPU8.subarray(this.customDataOffset,this.customDataOffset+this.customDataSize)}compute(e,t){var s;let r=((s=t==null?void 0:t.inputs)==null?void 0:s.map(u=>typeof u=="number"?this.inputs[u]:u))??this.inputs,i=(t==null?void 0:t.outputs)??[],n=(u,l,d)=>new Lr(this.module,l,this.output(u,d),d),a=(u,l)=>{let d=Tt(u,l);if(!d)throw new Error(`Unsupported data type: ${u}`);let h=d>0?this.backend.gpuDataManager.create(d).id:0;return new Lr(this.module,u,h,l)};return this.backend.run(e,r,i,n,a,this.outputCount)}output(e,t){let r=this.module.stackSave();try{let i=this.module.PTR_SIZE,n=i===4?"i32":"i64",a=this.module.stackAlloc((1+t.length)*i);this.module.setValue(a,t.length,n);for(let s=0;s<t.length;s++)this.module.setValue(a+i*(s+1),t[s],n);return this.module._JsepOutput(this.opKernelContext,e,a)}catch(i){throw new Error(`Failed to generate kernel's output[${e}] with dims [${t}]. If you are running with pre-allocated output, please make sure the output type/dims are correct. Error: ${i}`)}finally{this.module.stackRestore(r)}}},wc=async(e,t,r,i)=>{let n=t.jsepInit;if(!n)throw new Error("Failed to initialize JSEP. The WebAssembly module is not built with JSEP support.");if(e==="webgpu"){let a=(lg(),Qt(cc)).WebGpuBackend,s=new a;await s.initialize(r,i),n("webgpu",[s,u=>s.alloc(Number(u)),u=>s.free(u),(u,l,d,h=!1)=>{if(h)de("verbose",()=>`[WebGPU] jsepCopyGpuToGpu: src=${Number(u)}, dst=${Number(l)}, size=${Number(d)}`),s.memcpy(Number(u),Number(l));else{de("verbose",()=>`[WebGPU] jsepCopyCpuToGpu: dataOffset=${Number(u)}, gpuDataId=${Number(l)}, size=${Number(d)}`);let c=t.HEAPU8.subarray(Number(u>>>0),Number(u>>>0)+Number(d));s.upload(Number(l),c)}},async(u,l,d)=>{de("verbose",()=>`[WebGPU] jsepCopyGpuToCpu: gpuDataId=${u}, dataOffset=${l}, size=${d}`),await s.download(Number(u),()=>t.HEAPU8.subarray(Number(l)>>>0,Number(l+d)>>>0))},(u,l,d)=>s.createKernel(u,Number(l),d,t.UTF8ToString(t._JsepGetNodeName(Number(l)))),u=>s.releaseKernel(u),(u,l,d,h)=>{de("verbose",()=>`[WebGPU] jsepRun: sessionHandle=${d}, kernel=${u}, contextDataOffset=${l}`);let c=new _c(t,s,Number(l));return s.computeKernel(Number(u),c,h)},()=>s.captureBegin(),()=>s.captureEnd(),()=>s.replay()])}else{let a=new Ts(r);n("webnn",[a,()=>a.reserveTensorId(),s=>a.releaseTensorId(s),async(s,u,l,d,h)=>a.ensureTensor(s,u,l,d,h),(s,u)=>{a.uploadTensor(s,u)},async(s,u)=>a.downloadTensor(s,u),(s,u)=>a.registerMLContext(s,u),!!r.trace])}}}),bc,Nn,Dn,lt,$c,Pn,Wr,Un,qn,Ln,Wn,Vn,Gn,vc=q(()=>{Pe(),mm(),gm(),te(),vt(),Si(),us(),bc=(e,t)=>{_e()._OrtInit(e,t)!==0&&fe("Can't initialize onnxruntime.")},Nn=async e=>{bc(e.wasm.numThreads,Er(e.logLevel))},Dn=async(e,t)=>{var i,n;(n=(i=_e()).asyncInit)==null||n.call(i);let r=e.webgpu.adapter;if(t==="webgpu"){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not supported in current environment");if(r){if(typeof r.limits!="object"||typeof r.features!="object"||typeof r.requestDevice!="function")throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.")}else{let a=e.webgpu.powerPreference;if(a!==void 0&&a!=="low-power"&&a!=="high-performance")throw new Error(`Invalid powerPreference setting: "${a}"`);let s=e.webgpu.forceFallbackAdapter;if(s!==void 0&&typeof s!="boolean")throw new Error(`Invalid forceFallbackAdapter setting: "${s}"`);if(r=await navigator.gpu.requestAdapter({powerPreference:a,forceFallbackAdapter:s}),!r)throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.')}}if(t==="webnn"&&(typeof navigator>"u"||!navigator.ml))throw new Error("WebNN is not supported in current environment");{let a=(dg(),Qt(yc)).init;t==="webgpu"&&await a("webgpu",_e(),e,r),t==="webnn"&&await a("webnn",_e(),e)}},lt=new Map,$c=e=>{let t=_e(),r=t.stackSave();try{let i=t.PTR_SIZE,n=t.stackAlloc(2*i);t._OrtGetInputOutputCount(e,n,n+i)!==0&&fe("Can't get session input/output count.");let a=i===4?"i32":"i64";return[Number(t.getValue(n,a)),Number(t.getValue(n+i,a))]}finally{t.stackRestore(r)}},Pn=(e,t)=>{let r=_e(),i=r.stackSave(),n=0;try{let a=r.PTR_SIZE,s=r.stackAlloc(2*a);r._OrtGetInputOutputMetadata(e,t,s,s+a)!==0&&fe("Can't get session input/output metadata.");let u=Number(r.getValue(s,"*"));n=Number(r.getValue(s+a,"*"));let l=r.HEAP32[n/4];if(l===0)return[u,0];let d=r.HEAPU32[n/4+1],h=[];for(let c=0;c<d;c++){let m=Number(r.getValue(n+8+c*a,"*"));h.push(m!==0?r.UTF8ToString(m):Number(r.getValue(n+8+(c+d)*a,"*")))}return[u,l,h]}finally{r.stackRestore(i),n!==0&&r._OrtFree(n)}},Wr=e=>{let t=_e(),r=t._malloc(e.byteLength);if(r===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);return t.HEAPU8.set(e,r),[r,e.byteLength]},Un=async(e,t)=>{var c,m,y,_;let r,i,n=_e();Array.isArray(e)?[r,i]=e:e.buffer===n.HEAPU8.buffer?[r,i]=[e.byteOffset,e.byteLength]:[r,i]=Wr(e);let a=0,s=0,u=0,l=[],d=[],h=[];try{if([s,l]=await os(t),(t==null?void 0:t.externalData)&&n.mountExternalData){let x=[];for(let N of t.externalData){let D=typeof N=="string"?N:N.path;x.push(zi(typeof N=="string"?N:N.data).then(H=>{n.mountExternalData(D,H)}))}await Promise.all(x)}for(let x of(t==null?void 0:t.executionProviders)??[])if((typeof x=="string"?x:x.name)==="webnn"){if(n.shouldTransferToMLTensor=!1,typeof x!="string"){let N=x,D=N==null?void 0:N.context,H=N==null?void 0:N.gpuDevice,G=N==null?void 0:N.deviceType,Q=N==null?void 0:N.powerPreference;D?n.currentContext=D:H?n.currentContext=await n.webnnCreateMLContext(H):n.currentContext=await n.webnnCreateMLContext({deviceType:G,powerPreference:Q})}else n.currentContext=await n.webnnCreateMLContext();break}a=await n._OrtCreateSession(r,i,s),(c=n.webgpuOnCreateSession)==null||c.call(n,a),a===0&&fe("Can't create a session."),(m=n.jsepOnCreateSession)==null||m.call(n),n.currentContext&&(n.webnnRegisterMLContext(a,n.currentContext),n.currentContext=void 0,n.shouldTransferToMLTensor=!0);let[w,T]=$c(a),$=!!(t!=null&&t.enableGraphCapture),b=[],I=[],k=[],E=[],C=[];for(let x=0;x<w;x++){let[N,D,H]=Pn(a,x);N===0&&fe("Can't get an input name."),d.push(N);let G=n.UTF8ToString(N);b.push(G),k.push(D===0?{name:G,isTensor:!1}:{name:G,isTensor:!0,type:et(D),shape:H})}for(let x=0;x<T;x++){let[N,D,H]=Pn(a,x+w);N===0&&fe("Can't get an output name."),h.push(N);let G=n.UTF8ToString(N);I.push(G),E.push(D===0?{name:G,isTensor:!1}:{name:G,isTensor:!0,type:et(D),shape:H});{if($&&(t==null?void 0:t.preferredOutputLocation)===void 0){C.push("gpu-buffer");continue}let Q=typeof(t==null?void 0:t.preferredOutputLocation)=="string"?t.preferredOutputLocation:((y=t==null?void 0:t.preferredOutputLocation)==null?void 0:y[G])??"cpu",M=n.webnnIsGraphOutput;if(Q==="cpu"&&M&&M(a,G)){C.push("ml-tensor-cpu-output");continue}if(Q!=="cpu"&&Q!=="cpu-pinned"&&Q!=="gpu-buffer"&&Q!=="ml-tensor")throw new Error(`Not supported preferred output location: ${Q}.`);if($&&Q!=="gpu-buffer")throw new Error(`Not supported preferred output location: ${Q}. Only 'gpu-buffer' location is supported when enableGraphCapture is true.`);C.push(Q)}}let A=null;return C.some(x=>x==="gpu-buffer"||x==="ml-tensor"||x==="ml-tensor-cpu-output")&&(u=n._OrtCreateBinding(a),u===0&&fe("Can't create IO binding."),A={handle:u,outputPreferredLocations:C,outputPreferredLocationsEncoded:C.map(x=>x==="ml-tensor-cpu-output"?"ml-tensor":x).map(x=>Ei(x))}),lt.set(a,[a,d,h,A,$,!1]),[a,b,I,k,E]}catch(w){throw d.forEach(T=>n._OrtFree(T)),h.forEach(T=>n._OrtFree(T)),u!==0&&n._OrtReleaseBinding(u)!==0&&fe("Can't release IO binding."),a!==0&&n._OrtReleaseSession(a)!==0&&fe("Can't release session."),w}finally{n._free(r),s!==0&&n._OrtReleaseSessionOptions(s)!==0&&fe("Can't release session options."),l.forEach(w=>n._free(w)),(_=n.unmountExternalData)==null||_.call(n)}},qn=e=>{var l,d,h;let t=_e(),r=lt.get(e);if(!r)throw new Error(`cannot release session. invalid session id: ${e}`);let[i,n,a,s,u]=r;s&&(u&&t._OrtClearBoundOutputs(s.handle)!==0&&fe("Can't clear bound outputs."),t._OrtReleaseBinding(s.handle)!==0&&fe("Can't release IO binding.")),(l=t.jsepOnReleaseSession)==null||l.call(t,e),(d=t.webnnOnReleaseSession)==null||d.call(t,e),(h=t.webgpuOnReleaseSession)==null||h.call(t,e),n.forEach(c=>t._OrtFree(c)),a.forEach(c=>t._OrtFree(c)),t._OrtReleaseSession(i)!==0&&fe("Can't release session."),lt.delete(e)},Ln=async(e,t,r,i,n,a,s=!1)=>{if(!e){t.push(0);return}let u=_e(),l=u.PTR_SIZE,d=e[0],h=e[1],c=e[3],m=c,y,_;if(d==="string"&&(c==="gpu-buffer"||c==="ml-tensor"))throw new Error("String tensor is not supported on GPU.");if(s&&c!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${a} when enableGraphCapture is true.`);if(c==="gpu-buffer"){let $=e[2].gpuBuffer;_=Tt(xt(d),h);{let b=u.jsepRegisterBuffer;if(!b)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');y=b(i,a,$,_)}}else if(c==="ml-tensor"){let $=e[2].mlTensor;_=Tt(xt(d),h);let b=u.webnnRegisterMLTensor;if(!b)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');y=b(i,$,xt(d),h)}else{let $=e[2];if(Array.isArray($)){_=l*$.length,y=u._malloc(_),r.push(y);for(let b=0;b<$.length;b++){if(typeof $[b]!="string")throw new TypeError(`tensor data at index ${b} is not a string`);u.setValue(y+b*l,Le($[b],r),"*")}}else{let b=u.webnnIsGraphInput,I=u.webnnIsGraphOutput;if(d!=="string"&&b&&I){let k=u.UTF8ToString(n);if(b(i,k)||I(i,k)){let E=xt(d);_=Tt(E,h),m="ml-tensor";let C=u.webnnCreateTemporaryTensor,A=u.webnnUploadTensor;if(!C||!A)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');let x=await C(i,E,h);A(x,new Uint8Array($.buffer,$.byteOffset,$.byteLength)),y=x}else _=$.byteLength,y=u._malloc(_),r.push(y),u.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,_),y)}else _=$.byteLength,y=u._malloc(_),r.push(y),u.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,_),y)}}let w=u.stackSave(),T=u.stackAlloc(4*h.length);try{h.forEach((b,I)=>u.setValue(T+I*l,b,l===4?"i32":"i64"));let $=u._OrtCreateTensor(xt(d),y,_,T,h.length,Ei(m));$===0&&fe(`Can't create tensor for input/output. session=${i}, index=${a}.`),t.push($)}finally{u.stackRestore(w)}},Wn=async(e,t,r,i,n,a)=>{var G,Q,M,j;let s=_e(),u=s.PTR_SIZE,l=lt.get(e);if(!l)throw new Error(`cannot run inference. invalid session id: ${e}`);let d=l[0],h=l[1],c=l[2],m=l[3],y=l[4],_=l[5],w=t.length,T=i.length,$=0,b=[],I=[],k=[],E=[],C=[],A=s.stackSave(),x=s.stackAlloc(w*u),N=s.stackAlloc(w*u),D=s.stackAlloc(T*u),H=s.stackAlloc(T*u);try{[$,b]=rs(a),bt("wasm prepareInputOutputTensor");for(let L=0;L<w;L++)await Ln(r[L],I,E,e,h[t[L]],t[L],y);for(let L=0;L<T;L++)await Ln(n[L],k,E,e,c[i[L]],w+i[L],y);$t("wasm prepareInputOutputTensor");for(let L=0;L<w;L++)s.setValue(x+L*u,I[L],"*"),s.setValue(N+L*u,h[t[L]],"*");for(let L=0;L<T;L++)s.setValue(D+L*u,k[L],"*"),s.setValue(H+L*u,c[i[L]],"*");if(m&&!_){let{handle:L,outputPreferredLocations:ge,outputPreferredLocationsEncoded:P}=m;if(h.length!==w)throw new Error(`input count from feeds (${w}) is expected to be always equal to model's input count (${h.length}).`);bt("wasm bindInputsOutputs");for(let U=0;U<w;U++){let J=t[U];await s._OrtBindInput(L,h[J],I[U])!==0&&fe(`Can't bind input[${U}] for session=${e}.`)}for(let U=0;U<T;U++){let J=i[U];(G=n[U])!=null&&G[3]?(C.push(k[U]),s._OrtBindOutput(L,c[J],k[U],0)!==0&&fe(`Can't bind pre-allocated output[${U}] for session=${e}.`)):s._OrtBindOutput(L,c[J],0,P[J])!==0&&fe(`Can't bind output[${U}] to ${ge[U]} for session=${e}.`)}$t("wasm bindInputsOutputs"),lt.set(e,[d,h,c,m,y,!0])}(Q=s.jsepOnRunStart)==null||Q.call(s,d),(M=s.webnnOnRunStart)==null||M.call(s,d);let F;m?F=await s._OrtRunWithBinding(d,m.handle,T,D,$):F=await s._OrtRun(d,N,x,w,H,T,D,$),F!==0&&fe("failed to call OrtRun().");let X=[],le=[];bt("wasm ProcessOutputTensor");for(let L=0;L<T;L++){let ge=Number(s.getValue(D+L*u,"*"));if(ge===k[L]||C.includes(k[L])){X.push(n[L]),ge!==k[L]&&s._OrtReleaseTensor(ge)!==0&&fe("Can't release tensor.");continue}let P=s.stackSave(),U=s.stackAlloc(4*u),J=!1,ee,$e=0;try{s._OrtGetTensorData(ge,U,U+u,U+2*u,U+3*u)!==0&&fe(`Can't access output tensor data on index ${L}.`);let pt=u===4?"i32":"i64",ct=Number(s.getValue(U,pt));$e=s.getValue(U+u,"*");let mr=s.getValue(U+u*2,"*"),jr=Number(s.getValue(U+u*3,pt)),Ne=[];for(let we=0;we<jr;we++)Ne.push(Number(s.getValue(mr+we*u,pt)));s._OrtFree(mr)!==0&&fe("Can't free memory for tensor dims.");let Oe=Ne.reduce((we,ie)=>we*ie,1);ee=et(ct);let ht=m==null?void 0:m.outputPreferredLocations[i[L]];if(ee==="string"){if(ht==="gpu-buffer"||ht==="ml-tensor")throw new Error("String tensor is not supported on GPU.");let we=[];for(let ie=0;ie<Oe;ie++){let De=s.getValue($e+ie*u,"*"),Kr=s.getValue($e+(ie+1)*u,"*"),gr=ie===Oe-1?void 0:Kr-De;we.push(s.UTF8ToString(De,gr))}X.push([ee,Ne,we,"cpu"])}else if(ht==="gpu-buffer"&&Oe>0){let we=s.jsepGetBuffer;if(!we)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let ie=we($e),De=Tt(ct,Oe);if(De===void 0||!ki(ee))throw new Error(`Unsupported data type: ${ee}`);J=!0,X.push([ee,Ne,{gpuBuffer:ie,download:s.jsepCreateDownloader(ie,De,ee),dispose:()=>{s._OrtReleaseTensor(ge)!==0&&fe("Can't release tensor.")}},"gpu-buffer"])}else if(ht==="ml-tensor"&&Oe>0){let we=s.webnnEnsureTensor,ie=s.webnnIsGraphInputOutputTypeSupported;if(!we||!ie)throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');if(Tt(ct,Oe)===void 0||!Ii(ee))throw new Error(`Unsupported data type: ${ee}`);if(!ie(e,ee,!1))throw new Error(`preferredLocation "ml-tensor" for ${ee} output is not supported by current WebNN Context.`);let De=await we(e,$e,ct,Ne,!1);J=!0,X.push([ee,Ne,{mlTensor:De,download:s.webnnCreateMLTensorDownloader($e,ee),dispose:()=>{s.webnnReleaseTensorId($e),s._OrtReleaseTensor(ge)}},"ml-tensor"])}else if(ht==="ml-tensor-cpu-output"&&Oe>0){let we=s.webnnCreateMLTensorDownloader($e,ee)(),ie=X.length;J=!0,le.push((async()=>{let De=[ie,await we];return s.webnnReleaseTensorId($e),s._OrtReleaseTensor(ge),De})()),X.push([ee,Ne,[],"cpu"])}else{let we=Ir(ee),ie=new we(Oe);new Uint8Array(ie.buffer,ie.byteOffset,ie.byteLength).set(s.HEAPU8.subarray($e,$e+ie.byteLength)),X.push([ee,Ne,ie,"cpu"])}}finally{s.stackRestore(P),ee==="string"&&$e&&s._free($e),J||s._OrtReleaseTensor(ge)}}m&&!y&&(s._OrtClearBoundOutputs(m.handle)!==0&&fe("Can't clear bound outputs."),lt.set(e,[d,h,c,m,y,!1]));for(let[L,ge]of await Promise.all(le))X[L][2]=ge;return $t("wasm ProcessOutputTensor"),X}finally{(j=s.webnnOnRunEnd)==null||j.call(s,d),s.stackRestore(A),I.forEach(F=>s._OrtReleaseTensor(F)),k.forEach(F=>s._OrtReleaseTensor(F)),E.forEach(F=>s._free(F)),$!==0&&s._OrtReleaseRunOptions($),b.forEach(F=>s._free(F))}},Vn=e=>{let t=_e(),r=lt.get(e);if(!r)throw new Error("invalid session id");let i=r[0],n=t._OrtEndProfiling(i);n===0&&fe("Can't get an profile file name."),t._OrtFree(n)},Gn=e=>{let t=[];for(let r of e){let i=r[2];!Array.isArray(i)&&"buffer"in i&&t.push(i.buffer)}return t}}),dt,Ae,Gt,pr,cr,Vr,Hn,Gr,At,Ot,xc,Tc,Sc,kc,Ic,Ec,zc,Cc,Ac=q(()=>{Pe(),vc(),vt(),$i(),dt=()=>!!me.wasm.proxy&&typeof document<"u",Gt=!1,pr=!1,cr=!1,Gr=new Map,At=(e,t)=>{let r=Gr.get(e);r?r.push(t):Gr.set(e,[t])},Ot=()=>{if(Gt||!pr||cr||!Ae)throw new Error("worker not ready")},xc=e=>{switch(e.data.type){case"init-wasm":Gt=!1,e.data.err?(cr=!0,Hn[1](e.data.err)):(pr=!0,Hn[0]()),Vr&&(URL.revokeObjectURL(Vr),Vr=void 0);break;case"init-ep":case"copy-from":case"create":case"release":case"run":case"end-profiling":{let t=Gr.get(e.data.type);e.data.err?t.shift()[1](e.data.err):t.shift()[0](e.data.out);break}}},Tc=async()=>{if(!pr){if(Gt)throw new Error("multiple calls to 'initWasm()' detected.");if(cr)throw new Error("previous call to 'initWasm()' failed.");if(Gt=!0,dt())return new Promise((e,t)=>{Ae==null||Ae.terminate(),Ya().then(([r,i])=>{try{Ae=i,Ae.onerror=a=>t(a),Ae.onmessage=xc,Hn=[e,t];let n={type:"init-wasm",in:me};!n.in.wasm.wasmPaths&&(r||yi)&&(n.in.wasm.wasmPaths={wasm:new URL("/MusicQuill/assets/ort-wasm-simd-threaded.jsep-CVw3nYo7.wasm",self.location.href).href}),Ae.postMessage(n),Vr=r}catch(n){t(n)}},t)});try{await Ti(me.wasm),await Nn(me),pr=!0}catch(e){throw cr=!0,e}finally{Gt=!1}}},Sc=async e=>{if(dt())return Ot(),new Promise((t,r)=>{At("init-ep",[t,r]);let i={type:"init-ep",in:{epName:e,env:me}};Ae.postMessage(i)});await Dn(me,e)},kc=async e=>dt()?(Ot(),new Promise((t,r)=>{At("copy-from",[t,r]);let i={type:"copy-from",in:{buffer:e}};Ae.postMessage(i,[e.buffer])})):Wr(e),Ic=async(e,t)=>{if(dt()){if(t!=null&&t.preferredOutputLocation)throw new Error('session option "preferredOutputLocation" is not supported for proxy.');return Ot(),new Promise((r,i)=>{At("create",[r,i]);let n={type:"create",in:{model:e,options:{...t}}},a=[];e instanceof Uint8Array&&a.push(e.buffer),Ae.postMessage(n,a)})}else return Un(e,t)},Ec=async e=>{if(dt())return Ot(),new Promise((t,r)=>{At("release",[t,r]);let i={type:"release",in:e};Ae.postMessage(i)});qn(e)},zc=async(e,t,r,i,n,a)=>{if(dt()){if(r.some(s=>s[3]!=="cpu"))throw new Error("input tensor on GPU is not supported for proxy.");if(n.some(s=>s))throw new Error("pre-allocated output tensor is not supported for proxy.");return Ot(),new Promise((s,u)=>{At("run",[s,u]);let l=r,d={type:"run",in:{sessionId:e,inputIndices:t,inputs:l,outputIndices:i,options:a}};Ae.postMessage(d,Gn(l))})}else return Wn(e,t,r,i,n,a)},Cc=async e=>{if(dt())return Ot(),new Promise((t,r)=>{At("end-profiling",[t,r]);let i={type:"end-profiling",in:e};Ae.postMessage(i)});Vn(e)}}),Fn,Oc,Mc,pg=q(()=>{Pe(),Ac(),te(),hi(),us(),Fn=(e,t)=>{switch(e.location){case"cpu":return[e.type,e.dims,e.data,"cpu"];case"gpu-buffer":return[e.type,e.dims,{gpuBuffer:e.gpuBuffer},"gpu-buffer"];case"ml-tensor":return[e.type,e.dims,{mlTensor:e.mlTensor},"ml-tensor"];default:throw new Error(`invalid data location: ${e.location} for ${t()}`)}},Oc=e=>{switch(e[3]){case"cpu":return new Te(e[0],e[2],e[1]);case"gpu-buffer":{let t=e[0];if(!ki(t))throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);let{gpuBuffer:r,download:i,dispose:n}=e[2];return Te.fromGpuBuffer(r,{dataType:t,dims:e[1],download:i,dispose:n})}case"ml-tensor":{let t=e[0];if(!Ii(t))throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);let{mlTensor:r,download:i,dispose:n}=e[2];return Te.fromMLTensor(r,{dataType:t,dims:e[1],download:i,dispose:n})}default:throw new Error(`invalid data location: ${e[3]}`)}},Mc=class{async fetchModelAndCopyToWasmMemory(e){return kc(await zi(e))}async loadModel(e,t){Ke();let r;typeof e=="string"?r=await this.fetchModelAndCopyToWasmMemory(e):r=e,[this.sessionId,this.inputNames,this.outputNames,this.inputMetadata,this.outputMetadata]=await Ic(r,t),qe()}async dispose(){return Ec(this.sessionId)}async run(e,t,r){Ke();let i=[],n=[];Object.entries(e).forEach(c=>{let m=c[0],y=c[1],_=this.inputNames.indexOf(m);if(_===-1)throw new Error(`invalid input '${m}'`);i.push(y),n.push(_)});let a=[],s=[];Object.entries(t).forEach(c=>{let m=c[0],y=c[1],_=this.outputNames.indexOf(m);if(_===-1)throw new Error(`invalid output '${m}'`);a.push(y),s.push(_)});let u=i.map((c,m)=>Fn(c,()=>`input "${this.inputNames[n[m]]}"`)),l=a.map((c,m)=>c?Fn(c,()=>`output "${this.outputNames[s[m]]}"`):null),d=await zc(this.sessionId,n,u,s,l,r),h={};for(let c=0;c<d.length;c++)h[this.outputNames[s[c]]]=a[c]??Oc(d[c]);return qe(),h}startProfiling(){}endProfiling(){Cc(this.sessionId)}}}),Bc={};Ut(Bc,{OnnxruntimeWebAssemblyBackend:()=>Kn,initializeFlags:()=>jn,wasmBackend:()=>Rc});var jn,Kn,Rc,cg=q(()=>{Pe(),Ac(),pg(),jn=()=>{(typeof me.wasm.initTimeout!="number"||me.wasm.initTimeout<0)&&(me.wasm.initTimeout=0);let e=me.wasm.simd;if(typeof e!="boolean"&&e!==void 0&&e!=="fixed"&&e!=="relaxed"&&(console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`),me.wasm.simd=!1),typeof me.wasm.proxy!="boolean"&&(me.wasm.proxy=!1),typeof me.wasm.trace!="boolean"&&(me.wasm.trace=!1),typeof me.wasm.numThreads!="number"||!Number.isInteger(me.wasm.numThreads)||me.wasm.numThreads<=0)if(typeof self<"u"&&!self.crossOriginIsolated)me.wasm.numThreads=1;else{let t=typeof navigator>"u"?Yf("node:os").cpus().length:navigator.hardwareConcurrency;me.wasm.numThreads=Math.min(4,Math.ceil((t||1)/2))}},Kn=class{async init(e){jn(),await Tc(),await Sc(e)}async createInferenceSessionHandler(e,t){let r=new Mc;return await r.loadModel(e,t),r}},Rc=new Kn});Pe(),Pe(),Pe();var hg="1.24.2";{let e=(cg(),Qt(Bc)).wasmBackend;qt("webgpu",e,5),qt("webnn",e,5),qt("cpu",e,10),qt("wasm",e,10)}Object.defineProperty(me.versions,"web",{value:hg,enumerable:!0});/**
* @license
* Copyright 2021 Google LLC. All Rights Reserved.
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
* http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
* =============================================================================
*//**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 *//**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */const fg=128,mg=2,Nc=self.location.origin+"/MusicQuill";me.logLevel="error",me.wasm.wasmPaths=self.location.origin+"/MusicQuill/wasm/";class Dc{constructor(t,r){this.c=t,this.h=r}dispose(){this.h.dispose(),this.c.dispose()}}class Pc{constructor(){this.modelPath=`${Nc}/beatss.onnx`,this.session=null,this.hiddenSize=fg,this.numLayers=mg}async init(){this.session=await Xt.create(this.modelPath,{executionProviders:["webgpu"],graphOptimizationLevel:"extended",logSeverityLevel:3})}async forward(t,r,i,n=[0,0],a=null){if(this.session||await this.init(),!a){const m=[this.numLayers,1,this.hiddenSize];a=new Dc(new Te("float32",new Float32Array(256).fill(0),m),new Te("float32",new Float32Array(256).fill(0),m))}const s=new Float32Array([t,r,i,...n]),u=new Te("float32",s,[1,1,5]),l={x:u,h_in:a.h,c_in:a.c},d=await this.session.run(l),h=d.beat.data[0],c=d.downbeat.data[0];return u.dispose(),d.beat.dispose(),d.downbeat.dispose(),a&&a.dispose(),[{beat:h,downbeat:c},new Dc(d.c_out,d.h_out)]}async dispose(){this.session&&(await this.session.release(),this.session=null),this.lastHidden&&(this.lastHidden.h.dispose(),this.lastHidden.c.dispose(),this.lastHidden=null),console.info("BeatSSModel resources released.")}}async function gg(){console.debug("Test MidiBeatSS weights (ONNX)");const e=new Pc;await e.init();const t=await fetch(`${Nc}/test.json`).then(s=>s.json());let r=0,i=0,n=null;const a=.05;for(let s=0;s<128;++s){const u=t.feats[s],[l,d]=await e.forward(u[0],u[1],u[2],[u[3],u[4]],n),h=t.beat_logits[s],c=t.downbeat_logits[s];r+=Math.abs(l.beat-h),i+=Math.abs(l.downbeat-c),n=d}if(n&&(n.h.dispose(),n.c.dispose()),console.info(`ONNX Test Results -> BeatErr: ${r.toFixed(4)}, DownbeatErr: ${i.toFixed(4)}`),r+i>a)throw console.warn("OnlineMBT Test failed."),new Error("OnlineMBT test failed");console.info("OnlineMBT Passed decoder test.")}const hr=.4,Mt=.5,Uc=e=>1/(1+Math.exp(-e));let Qn=null;class yg{constructor(){this.lastTime=null,this.lastBeatPred=0,this.lastDownbeatPred=0,this.lastHidden=null}async init(){Qn||(Qn=(async()=>{globalThis._onlineMBTTestRan||(globalThis._onlineMBTTestRan=!0,await gg())})()),this.dec=new Pc,await Qn,await this.dec.init(),this.track(0,21,0),this.reset()}async track(t,r,i,n=!1){i=i===void 0?64:i;let a=this.lastTime===null?0:t-this.lastTime;if(a<0?(console.warn("Warning: Specified time is in the past"),a=0):a>100&&console.warn("Over 100s between two notes. Did you feed time in millisecond to the model?"),r<21||r>=109)throw"Specified MIDI note is out of piano's range";const s=Math.log1p(a);n&&(console.info("Online *** db hinted ***"),this.lastBeatPred=1,this.lastDownbeatPred=1);const[u,l]=await this.dec.forward(r-21,s,i,[this.lastBeatPred,this.lastDownbeatPred],this.lastHidden);this.lastTime=t,this.lastHidden=l;const d=Uc(u.beat),h=Uc(u.downbeat);return this.lastBeatPred=+(d>hr),this.lastDownbeatPred=+(h>Mt),[d,h]}reset(){console.debug("Reset OnlineMBT"),this.lastHidden!==null&&this.lastHidden.dispose(),this.lastTime=null,this.lastHidden=null,this.lastBeatPred=0,this.lastDownbeatPred=0}async dispose(){var t;this.lastHidden!==null&&this.lastHidden.dispose(),await((t=this.dec)==null?void 0:t.dispose())}}function _g(e){return`${e.timestamp}-${e.pitch}`}const wg={2:{1:1,2:4,3:3,4:4},4:{1:1,2:4,3:3,4:4,5:5,6:2,8:4},8:{3:1,4:4,5:5,6:2,8:4,9:3,12:4},16:{6:2,8:2,9:3,12:4,16:4,24:4}},bg={2:{1:1,2:2,3:3,4:4},4:{1:1,2:2,3:3,4:4,5:5,6:2,8:4},8:{3:1,4:2,5:5,6:2,8:4,9:3,12:4},16:{6:2,8:2,9:3,12:4,16:4,24:4}};function Ht(e,t=null){if(!e)throw new Error(`Assertion failed: ${t}`)}function $g(e,t){if(e._globalTactus==null||t._globalTactus==null)return console.warn("trying to calculate beat point distance without _globalTactus info"),0;const r=(t.tatum-e.tatum)/24;return Math.abs(t._globalTactus-e._globalTactus+r)}const vg=3e3,xg=150,qc=(e,t=0)=>{if(e.length===0)return t;const r=[...e].sort((n,a)=>n-a),i=Math.floor(r.length/2);return r.length%2!==0?r[i]:(r[i-1]+r[i])/2};function Tg(e,t=xg,r=4){return[...e].sort((i,n)=>{const a=i.timestamp-n.timestamp;return Math.abs(a)>t?a:i.tactus!==n.tactus?(n.tactus-i.tactus+r)%r>2?1:-1:i.tatum!==n.tatum?i.tatum-n.tatum:a})}function Lc(e){const t=Tg(e),r=[];let i=0;for(;i<t.length;){const n=t[i],a=[n];let s=i+1;for(;s<t.length;){const l=t[s];if(Math.abs(l.timestamp-t[s-1].timestamp)>vg)break;if(l.tactus===n.tactus&&l.tatum===n.tatum)a.push(l),s++;else break}const u=qc(a.map(l=>l.timestamp));r.push({tactus:n.tactus,tatum:n.tatum,beatpoints:a,timestamp:u,isAnchor:a.some(l=>l.isAnchor)}),i=s}return r}function Sg(e){let t=0,r=0;for(const n of e){const a=n.tatum;if(a===0)continue;const s=a%8===0,u=a%3===0&&a!=12;s&&!u&&(r+=3),u&&!s&&(t+=1)}return r>t?8:4}function kg(e){const t=[];if(e.length===0)return[];let r=[e[0]];for(let i=1;i<e.length;i++)e[i].meter[0]===e[i-1].meter[0]?r.push(e[i]):(t.push(r),r=[e[i]]);return t.push(r),t.flatMap(i=>{let n=0,a=0;i.forEach(u=>{u.bpPositions.forEach(l=>{const d=l.tatum;if(d===0)return;const h=d%8===0,c=d%3===0&&d!=12;h&&!c&&(a+=3),c&&!h&&(n+=1)})});const s=a>n;return i.map(u=>{const l=u.meter[0];return s?{...u,meter:[l*3,8]}:{...u,meter:[l,4]}})})}function Ig(e){if(e.length==0)return[];const t=Lc(e),r=zg(t);return kg(r)}function Eg(e){return Ig(e)}function zg(e){if(e.length===0)return[];const t=[],r=e.filter(u=>u.tatum===0);for(let u=1;u<r.length;u++){const l=r[u-1],d=r[u];if(d.tactus>l.tactus&&d.tatum===0&&l.tatum===0){const h=d.tactus-l.tactus,c=(d.timestamp-l.timestamp)/h;t.push(c)}}t.length==0&&console.warn("Did not find appropriate tactus-level anchors for tempo reference! This should not happen. Setting Ms/beat to 1000ms and will have severe implications.");const i=qc(t,1e3),n=[];let a=[];for(let u=0;u<e.length;u++){const l=e[u],d=e[u+1];a.push(l),(!d||d.tactus<l.tactus)&&(n.push(a),a=[])}const s=[];for(let u=0;u<n.length;u++){const l=n[u],d=n[u+1],h=Math.max(...l.map(m=>m.tactus));let c;if(d){const m=d[0].timestamp-l[0].timestamp,y=Math.round(m/i);c=Math.max(h+1,y)}else c=s.length>0?s[s.length-1].nTactus:h+1;s.push({bpPositions:l,meter:[c,4],nTactus:c,_isOnline:!1})}return s}const Wc=30;class Cg{constructor(){this.beatTimes=[],this.activeNotes=new Map,this.runningTactusIdx=0,this._globalTactus=0,this.meterType="simple",this.quantLevel=.25}reset(){this.beatTimes=[],this.activeNotes.clear(),this.runningTactusIdx=0,this._globalTactus=0,this.meterType="simple",this.quantLevel=.25}changeMeterType(t){console.warn("change meter type not fully tested yet. may cause problem"),this.meterType=t}changeQuantLevel(t){Ht(Math.abs(t-.25)<1e-5||Math.abs(t-.5)<1e-5,"Currently only 8th and 16th-note-level quantization supported"),this.quantLevel=t}quantStep(){const t=Math.round(.5/this.quantLevel*100)/100;return this.meterType=="simple"?1/(2*t):1/(3*t)}processBeat(t,r){const i=[],n=this.beatTimes.length>0?this.beatTimes.at(-1):t;if(Math.abs(n-t)<110){this.beatTimes.push(t),r.some(l=>l.beatType=="db")&&(this.runningTactusIdx=0);for(const l of r){const d={timestamp:l.timestamp,tactus:this.runningTactusIdx,tatum:0,isAnchor:!1,midiPtr:l,isOnline:!0,_globalTactus:this._globalTactus};l.type==="on"?(i.push(d),this.activeNotes.set(l.pitch,{startTime:l.timestamp,beatPoint:d})):l.type==="off"&&this.handleNoteOff(l,d)}return i}const a=[...r].sort((l,d)=>l.timestamp-d.timestamp),s=this.buildBeatGrid(n,t);for(const l of a){const d=l.timestamp;let h=0,c=this.runningTactusIdx;for(let b=0;b<s.length-1;b++)if(s[b]-Wc<d&&d<s[b+1]+Wc){h=b;break}const m=s[h],_=(s.length>1?s[h+1]:m)-m,w=Math.max(0,(d-m)/_);let T=24*Math.round(w/this.quantStep())*this.quantStep();T==24&&(c+=1,T=0),l.beatType!="n"&&(T=0);const $={timestamp:d,tactus:c,tatum:T,isAnchor:!1,midiPtr:l,isOnline:!0,_globalTactus:this._globalTactus};l.type==="on"?(i.push($),this.activeNotes.set(l.pitch,{startTime:l.timestamp,beatPoint:$})):l.type==="off"&&this.handleNoteOff(l,$)}const u=i.length>=1?i.at(-1).tactus-this.runningTactusIdx:0;return Ht(u<=1,"beat online interpolator tactus increment can only be 1"),this.runningTactusIdx+=u,this._globalTactus+=u,this.beatTimes.push(t),this.beatTimes.length>8&&this.beatTimes.shift(),i}handleNoteOff(t,r){const i=this.activeNotes.get(t.pitch);i!=null&&(i.beatPoint.duration=$g(i.beatPoint,r),this.activeNotes.delete(t.pitch))}buildBeatGrid(t,r){return Math.abs(t-r)<110?[r]:[t,r]}}function Ag(e,t=null){return e.length==0?[]:(Ht(e[0].isOnline,"onlineBeatPointsToBPMeasures can only process online beat points"),Bg(e,t),Og(e))}function Og(e){if(e.length==0)return[];const t=Lc(e);return Mg(t)}function Mg(e){if(e.length===0)return[];const t=[],r=[0];for(let a=1;a<e.length;a++){const s=e[a-1];e[a].tactus===0&&s.tactus!==0&&r.push(a)}r.push(e.length);let i=[4,4];for(let a=0;a<r.length-1;a++){const s=r[a],u=r[a+1],l=e.slice(s,u),d=a===r.length-2;n(l,d)}function n(a,s=!1){if(a.length===0)return;const u=a[0].tactus,l=a.at(-1).tactus-u+1,d=Sg(a),h=d===8?3:1;let c=[...a];if(l<=4&&!s){const m=l,y=[m*h,d];Vc(c,u),t.push({bpPositions:c,meter:y,nTactus:m,_isOnline:!0}),i=y;return}for(;c.length>0;){const m=c[0].tactus,y=i[0]/h;let _=0;for(;_<c.length&&c[_].tactus-m<y;)_++;const w=c.splice(0,_),T=Math.max(...w.map(I=>I.tactus-m))+1,$=c.length>0?y:T;Vc(w,m);const b=[$*h,d];t.push({bpPositions:w,meter:b,nTactus:$})}}return t}function Vc(e,t){e.forEach(r=>{r.tactus-=t,r._globalTactus!==void 0&&(r._globalTactus-=t)})}function Bg(e,t){let r=0;const i=e.length;if(t&&t.length>0)for(const n of t){let a=-1,s=110;for(let u=0;u<i;u++){if(e[u].tatum!==0)continue;const l=e[u].timestamp-n,d=Math.abs(l);if(l>110)break;d<s&&(s=d,a=u)}a!==-1&&(e[a].tactus=0,e[a].isAnchor=!0)}for(;r<i;){if(e[r].tatum!==0){r++;continue}let n=r,a=!1;for(;n<i&&(e[n].tactus===0&&(a=!0),n+1<i&&e[n+1].timestamp-e[n].timestamp<110&&e[n+1].tatum===0);)n++;if(a)for(let s=r;s<=n;s++)e[s].tactus=0;r=n+1}}function Rg(e){if(e.length==0)return[];const t=e.filter(a=>a.isOnline===!0),r=e.filter(a=>!a.isOnline),i=Ag(t);return[...Eg(r),...i]}function Ng(e){if(e.length==0)return[];const t=[];return e.forEach((r,i)=>{var m,y;const[n,a]=r.meter,s={timeSignature:r.meter,number:i+1,keySignature:0,notes:[]},u=n*(4/a);let l=((m=wg[a])==null?void 0:m[n])??1;r._isOnline&&(l=((y=bg[a])==null?void 0:y[n])??1);const d=n/l,h=4/a;let c=[];r.bpPositions.forEach(_=>{const w=_.tatum/24,T=(_.tactus+w)*d*h;_.beatpoints.forEach($=>{let I=($.duration?$.duration:.5)*d*h;const k={id:_g($.midiPtr),pitch:$.midiPtr.pitch,duration:I,onset:T,staff:$.midiPtr.handType==="treble"?1:2,voice:1,measure:i+1,offlineFix:!$.isOnline,midiEvent:$.midiPtr};c.push(k)})}),c.sort((_,w)=>_.onset-w.onset);for(let _=0;_<c.length;_++){const w=c[_];let T=u;for(let b=_+1;b<c.length;b++){const I=c[b];if(!(I.onset<=w.onset+.001)&&I.staff===w.staff){T=I.onset;break}}const $=Math.max(0,T-w.onset);w.duration>$&&(w.duration=$)}s.notes=c,t.push(s)}),t}function Dg(e){return{measures:JSON.parse(JSON.stringify(e))}}JSON.parse(JSON.stringify([{number:1,notes:[],timeSignature:[4,4],keySignature:0}]));const Pg=4,Ug=30,qg=10,Gc=64;class Lg{constructor(t){this.structuredNotes=[],this.structNoteMap=new Map,this._measures=[this.createEmptyMeasure(1)],this.rawEvents=[],this.rawOnsetEvents=[],this.beatPoints=[],this.activeNotes=new Map,this.currentBlockMidi=[],this.enableOffline=!0,this.pendingDownbeatCount=0,this.pendingNoteCount=0,this.offlinePtr=0,this.offCurrMeter=[4,4],this.models=t,this.onlineInterpolatorOld=null,this.onlineBeatInterpolator=new Cg,this.reset()}async init(){const t=this.models.loadAll();return this.reset(),t}reset(){this.rawEvents=[],this.rawOnsetEvents=[],this._measures=[this.createEmptyMeasure(1)],this.activeNotes.clear(),this.structNoteMap.clear(),this.structuredNotes=[],this.beatProbs=[],this.downbeatProbs=[],this.currentBlockMidi=[],this.offlinePtr=0,this.pendingNoteCount=0,this.pendingDownbeatCount=0,this.beatPoints=[],this.offCurrMeter=[4,4],this.models.resetAll(),this.onlineBeatInterpolator.reset()}async dispose(){await this.models.disposeAll()}updateScore(t){const r=structuredClone(t);performance.now();const i=Rg(r),n=Ng(i),a=Dg(n);postMessage({type:"scoreUpdate",scoreState:a})}async onlineTranscription(t,r,i){if(t.type!="on")return!1;let[n,a]=[0,0];if(r==null||i==null?(console.warn("Running internal beat tracking"),[n,a]=await this.trackBeat(t)):[n,a]=[r,i],t.beatType=n>hr||a>Mt?a>Mt?"db":"b":"n",t.handType=this.predictHandType(t),n>hr||a>Mt){const s=this.onlineBeatInterpolator.processBeat(t.timestamp,this.currentBlockMidi);return this.beatPoints.push(...s),this.updateScore(this.beatPoints),this.currentBlockMidi=[],!0}return!1}async offlineTranscription(){const[t,r]=this.calOfflineUpdateSpan(),i=this.rawOnsetEvents.slice(t,r),n=Math.min(Gc,this.offlinePtr-t),a=Math.max(0,r-qg-this.offlinePtr);if(Ht(n+a<=i.length,`History(${n}) + target(${a}) must <= midi seq${i.length}`),a==0){console.debug("offlineTranscription: targetNoteCount is zero thus skip prediction, offlinePtr:",this.offlinePtr,"target range:",[t,r]);return}const s=this.bPointToTokens(this.beatPoints.slice(t,t+n));this.offlinePtr==0&&Ht(s.length==0);let u=await this.trackBeatPhase(i,s,a);Ht(u.length==a,`we want ${a} beat points but received ${u.length}`),this.offlinePtr+=a;const l=this.beatPhaseToBeatPoints(i.slice(n,n+a),u);this.beatPoints.splice(t+n,t+n+a,...l)}resetPendingCounters(){this.pendingNoteCount=0,this.pendingDownbeatCount=0,console.debug("Counters reset: Offline task acknowledged.")}async trackBeat(t,r){if(t.type==="on"&&this.models.beatTracker){let[a,s]=await this.models.beatTracker.track(t.timestamp/1e3,t.pitch,t.velocity);r&&(a=1,s=1),this.beatProbs.push(a),this.downbeatProbs.push(s)}let i=this.beatProbs.length>0?this.beatProbs[this.beatProbs.length-1]:0,n=this.downbeatProbs.length>0?this.downbeatProbs[this.downbeatProbs.length-1]:0;return postMessage({type:"beatProbUpdate",beatProb:i,downbeatProb:n,event:t}),[i,n]}async trackBeatPhase(t,r=[],i=-1){const n=this.models.bpTracker.tokenizer.tokenizeDt(t),a=await this.models.bpTracker.predict(n,i,r);return this.models.bpTracker.tokenizer.decodeBeat(a).slice(r.length/2,r.length/2+i)}predictHandType(t){return this.models.handSeparator.classify(t.pitch)}setOfflineStatus(t){this.enableOffline=t}shouldOfflineRefine(){return this.enableOffline?this.pendingDownbeatCount>Pg||this.pendingNoteCount>Ug:!1}calOfflineUpdateSpan(){const t=Math.max(0,this.offlinePtr-Gc,0),r=Math.min(this.rawOnsetEvents.length,t+this.models.bpTracker.tokenizer.maxNoteCount());return console.debug("callOfflineRange:",t,r,"vs rawlength:",this.rawOnsetEvents.length),[t,r]}bPointToTokens(t){if(t.length==0)return[];const r=t.map(i=>[i.tactus,i.tatum]);return this.models.bpTracker.tokenizer.tokenizeBeat(r)}beatPhaseToBeatPoints(t,r){if(t.length!==r.length)throw new Error(`beatPhaseToBeatPoints length mismatch: MIDI ${t.length}, BeatPhase ${r.length}`);return t.map((i,n)=>{const[a,s]=r[n];return{timestamp:i.timestamp,tactus:a,tatum:s,isAnchor:!!i.isDbtGuide,midiPtr:i,isOnline:!1}})}createEmptyMeasure(t){return{number:t,notes:[],timeSignature:[4,4],keySignature:0}}getScoreState(){return this._measures=Wg(this.structuredNotes),{measures:JSON.parse(JSON.stringify(this._measures))}}isAllLoaded(){return this.models.isAllLoaded}async onlineTranscriptionOld(t,r,i){var s;let[n,a]=[0,0];if(r==null||i==null?(console.warn("Running internal beat tracking"),[n,a]=await this.trackBeat(t)):[n,a]=[r,i],t.beatType=n>hr||a>Mt?a>Mt?"db":"b":"n",t.handType=this.predictHandType(t),n>hr||a>Mt){const u=(s=this.onlineInterpolatorOld)==null?void 0:s.processBeat(t.timestamp,this.currentBlockMidi);return this.structuredNotes.push(...u.snotes),u.snoteMap.forEach((l,d)=>{this.structNoteMap.set(d,l)}),postMessage({type:"scoreUpdate",scoreState:this.getScoreState()}),!0}return!1}midiStateUpdate(t,r){this.rawEvents.push(t),this.currentBlockMidi.push(t),t.type==="on"?(this.rawOnsetEvents.push(t),this.activeNotes.set(t.pitch,t),r>=.5&&(this.pendingDownbeatCount+=1),this.pendingNoteCount+=1):t.type=="off"?this.activeNotes.delete(t.pitch):t.type=="cc"||console.warn("received unknown event type:",t)}async transcribeMidiOld(t,r,i){if(console.warn("This is old transcription logic, left for legacy"),!this.models.isAllLoaded){console.warn("TranscriptionEngine: models are not all loaded!");return}t.velocity!==void 0&&(this.currentBlockMidi.push(t),t.type==="on"?(this.activeNotes.set(t.pitch,t),await this.onlineTranscription(t,r,i)&&(this.currentBlockMidi=[]),i>=.5&&(this.pendingDownbeatCount+=1),this.pendingNoteCount+=1,this.shouldOfflineRefine()&&(console.debug("Trigger offline:",this.pendingNoteCount,this.pendingDownbeatCount),this.pendingDownbeatCount=0,this.pendingNoteCount=0)):t.type=="off"?this.activeNotes.delete(t.pitch):t.type=="cc"||console.warn("received unknown event type:",t))}}function Wg(e,t=!0){if(e.length===0)return[{number:1,notes:[],timeSignature:[4,4],keySignature:0}];const r=new Map;for(const a of e)r.has(a.measure)||r.set(a.measure,[]),r.get(a.measure).push(a);const i=Array.from(r.keys()).sort((a,s)=>a-s),n=[];for(let a=0;a<i.length;a++){const s=i[a],u=r.get(s),l=u.filter(c=>c.midiEvent&&c.midiEvent.beatType!=="n");let d=4;if(l.length>0){const c=Math.max(...l.map(m=>m.onset));d=Math.round(c)+1}else{const c=u.reduce((m,y)=>Math.max(m,y.onset+y.duration),0);d=Math.max(1,Math.ceil(c))}d=Math.min(4,Math.max(1,d));const h=Vg(u,d,t);n.push({number:s,notes:h,timeSignature:[d,4],keySignature:0})}return n}function Vg(e,t,r=!1){const i=e.map(s=>({...s})).sort((s,u)=>s.staff!==u.staff?s.staff-u.staff:s.voice!==u.voice?s.voice-u.voice:s.onset-u.onset),n=[],a={};for(const s of i){const u=`${s.staff}-${s.voice||1}`;a[u]||(a[u]=[]),a[u].push(s)}for(const s in a){const u=a[s];for(let l=0;l<u.length;l++){const d=u[l];d.onset>=t&&(d.onset=Math.max(0,t-.25));let h=t;for(let m=0;m<u.length;m++)u[m].onset>d.onset+.01&&u[m].onset<h&&(h=u[m].onset);const c=h-d.onset;if(d.duration=Math.round(d.duration*4)/4,r){const m=c-d.duration;m>0&&m<=.51&&(d.duration=c)}d.duration>c+.01&&(d.duration=Math.max(.25,Math.round(c*4)/4)),d.duration<=0&&(d.duration=.25),n.push(d)}}return n.sort((s,u)=>s.staff-u.staff||s.onset-u.onset)}const Hc=50,Fc=62;class Gg{constructor(){this.leftCentroid=Hc,this.rightCentroid=Fc,this.alpha=.3,this.HARD_BASS_CEILING=84,this.HARD_TREBLE_FLOOR=36}classify(t){if(t>this.HARD_BASS_CEILING)return"treble";if(t<this.HARD_TREBLE_FLOOR)return"bass";const r=Math.abs(t-this.leftCentroid),i=Math.abs(t-this.rightCentroid);return r<=i?(this.leftCentroid=this.leftCentroid*(1-this.alpha)+t*this.alpha,this.leftCentroid>this.rightCentroid&&(this.leftCentroid=this.rightCentroid-1),"bass"):(this.rightCentroid=this.rightCentroid*(1-this.alpha)+t*this.alpha,this.rightCentroid<this.leftCentroid&&(this.rightCentroid=this.leftCentroid+1),"treble")}reset(){this.leftCentroid=Hc,this.rightCentroid=Fc}}const Hg={token_type_list:["pitch","dt_time","tactus","tatum","pad","bos","eos"],dt_n_bins:255,max_time:10,multiplier:.5,max_enc_length:512},Fg={pitch:88,abs_time:0,dt_time:0,velocity:32,tactus:5,tatum:24,pad:1,bos:1,eos:1,mask:1};class jg{constructor(t){this.vocab_size_map={},this.token_offset_map={},this.vocab_size=0,this.config=t,this.max_enc_length=t.max_enc_length,this.max_dec_length=t.max_enc_length+2,this._loadConfig()}maxNoteCount(){return Math.floor(this.max_enc_length/2)}bosToken(){return this.token_offset_map.bos}eosToken(){return this.token_offset_map.eos}_loadConfig(){let t=0;this.config.token_type_list.forEach(i=>{let n=Fg[i];i==="abs_time"?n=Math.round(this.config.max_time/this.config.time_res):i==="dt_time"&&(n=this.config.dt_n_bins+1),this.vocab_size_map[i]=n,this.token_offset_map[i]=t,t+=n}),this.vocab_size=t}tokenizeAbs(t){const r=t.filter(u=>u.type==="on");if(r.length===0)return[];const i=new Array(r.length*2).fill(this.token_offset_map.pad),n=r[0].timestamp,a=this.config.time_res,s=this.vocab_size_map.abs_time;for(let u=0;u<r.length&&u*2+1<this.max_enc_length;u++){const l=r[u],d=l.timestamp-n,h=Math.min(Math.max(Math.round(d/a),0),s-1);i[u*2]=l.pitch+this.token_offset_map.pitch,i[u*2+1]=h+this.token_offset_map.abs_time}return i}tokenizeDt(t){const r=t.filter(l=>l.type==="on");if(r.length===0)return[];const i=new Array(r.length*2).fill(this.token_offset_map.pad),n=this.config.dt_n_bins,a=this.config.max_time,s=this.config.multiplier,u=n/Math.log1p(a/s);for(let l=0;l<r.length&&l*2+1<this.max_enc_length;l++){const d=r[l],h=d.timestamp/1e3,c=l===0?r[0].timestamp/1e3:r[l-1].timestamp/1e3,m=h-c;let y;if(m>=a)y=n;else{const _=Math.max(0,m)/s;y=Math.floor(Math.log1p(_)*u)}y=Math.min(Math.max(y,0),n),i[l*2]=d.pitch+this.token_offset_map.pitch,i[l*2+1]=y+this.token_offset_map.dt_time}return i}tokenizeBeat(t){const r=this.token_offset_map.tactus,i=this.token_offset_map.tatum,n=[];for(let a=0;a<t.length;a++){if(n.length+2>this.max_dec_length){console.warn("tokenizeBeat reached max dec length!",n.length+2);break}const[s,u]=t[a],l=s+r,d=u+i;n.push(l,d)}return n}decodeBeat(t){const r=this.token_offset_map.tactus,i=this.token_offset_map.tatum,n=r+this.vocab_size_map.tactus,a=i+this.vocab_size_map.tatum,s=this.token_offset_map.bos,u=this.token_offset_map.eos,l=this.token_offset_map.pad,d=t.filter(c=>c!==s&&c!==u&&c!==l);if(d.length===0)return[];const h=[];for(let c=0;c<d.length;c+=2){const m=d[c],y=d[c+1],_=m>=r&&m<n?m-r:-1;let w=-1;y!==void 0&&(w=y>=i&&y<a?y-i:-1),h.push([_,w])}return h}}const jc=typeof self<"u"?self.location.origin:"http://localhost:3000",Hr=jc+"/MusicQuill";me.logLevel="error",me.wasm.wasmPaths=jc+"/MusicQuill/wasm/";function Zn(e,t){if(!e)throw new Error(`Assertion failed: ${t}`)}function Kc(e,t,r){const i=(Date.now()-r)/1e3,n=e/t*100,a=(e/(i+1e-8)).toFixed(2),s=((t-e)/(e/i)).toFixed(1);return`|${"#".repeat(Math.floor(n/5))}${"-".repeat(20-Math.floor(n/5))}| ${n.toFixed(0)}% [${e}/${t}, ${a}it/s, elapsed: ${i}, etc: ${s}s]`}const Bt=class Bt{constructor(t={encoder:`${Hr}/encoder.onnx`,decoder:`${Hr}/decoder.onnx`}){this.modelPaths=t,this.tokenizer=new jg(Hg),this.encoderSession=null,this.decoderSession=null}async init(){return Bt.initPromise||(Bt.initPromise=(async()=>{console.debug("Init offline MBT and run one-time test"),this.encoderSession=await Xt.create(this.modelPaths.encoder,{executionProviders:["wasm"],graphOptimizationLevel:"extended"}),this.decoderSession=await Xt.create(this.modelPaths.decoder,{executionProviders:["wasm"],graphOptimizationLevel:"extended"}),await this.testModel()})()),Bt.initPromise}async predict(t,r=-1,i=null){if(!this.encoderSession||!this.decoderSession)throw new Error("Model not initialized");const n=i==null?0:i.length;Zn(n<=t.length,"prev beat tokens cannot exceed input midi token num!"),Zn(n%2==0,`${n}: if prev token provided, it must be pairs of beat tokens`);let a=r*2;r<0&&(a=Math.floor((t.length-n)/2)*2),Zn(n+a<=t.length,"can only generate up to provided midi token length");const s=1,u=t.length,l=new Te("int64",BigInt64Array.from(t.map(BigInt)),[s,u]),d=new Te("bool",new Uint8Array(u).fill(1),[s,1,1,u]),h=await this.encoderSession.run({enc_input:l,enc_mask:d}),{enc_hidden:c,enc_sin:m,enc_cos:y}=h;let _=[this.BOS_TOKEN_ID,...i??[]];_.length;const w=Date.now(),T=a;console.group(`Offline MBT Inference Progress: ${T} steps`);for(let $=0;$<a;$++){(($+1)%Math.max(Math.round(T/4),8)===0||$===T-1)&&console.info(Kc($+1,T,w));const b=new Te("int64",BigInt64Array.from(_.map(BigInt)),[s,_.length]),I=new Te("bool",new Uint8Array(_.length**2).fill(1),[s,1,_.length,_.length]),E=(await this.decoderSession.run({dec_input:b,enc_hidden:c,enc_sin:m,enc_cos:y,dec_mask:I,enc_mask:d})).logits,C=this.greedySelect(E);if(_.push(C),C===this.EOS_TOKEN_ID)break}return console.groupEnd(),_}greedySelect(t){const r=t.data,i=t.dims;Number(i[0]);const n=Number(i[1]),a=Number(i[2]),u=(n-1)*a;let l=0,d=r[u];for(let h=1;h<a;h++){const c=r[u+h];c>d&&(d=c,l=h)}return l}async testModel(){const t=await fetch(`${Hr}/test_offline.json`).then($=>$.json());console.debug("Starting Offline MBT Test...",t);let r=0;const i=t.input_enc[0],n=t.input_dec[0],a=t.logits[0],s=1,u=i.length,l=new Te("int64",BigInt64Array.from(i.map(BigInt)),[s,u]),d=new Te("bool",new Uint8Array(u).fill(1),[s,1,1,u]),h=await this.encoderSession.run({enc_input:l,enc_mask:d}),{enc_hidden:c,enc_sin:m,enc_cos:y}=h,_=Date.now(),w=n.length-1;console.group(`Inference Progress: ${w} steps`);for(let $=0;$<n.length-1;$++){(($+1)%Math.max(Math.round(w/4),8)===0||$===w-1)&&console.info(Kc($+1,w,_));const b=n.slice(0,$+1),I=new Te("int64",BigInt64Array.from(b.map(BigInt)),[s,b.length]),k=new Te("bool",new Uint8Array(b.length**2).fill(1),[s,1,b.length,b.length]),C=(await this.decoderSession.run({dec_input:I,enc_hidden:c,enc_sin:m,enc_cos:y,dec_mask:k,enc_mask:d})).logits.data,A=a[$];let x=0;for(let N=0;N<C.length;N++)x+=Math.pow(C[N]-A[N],2);r+=x/C.length}console.groupEnd();const T=r/(n.length-1);if(T>.01)throw new Error(`Model accuracy test failed. High MSE: ${T}`);console.info(`OfflineMBT passed decoder test. Average Logit MSE: ${T.toFixed(6)}`)}async testHintedGeneration(){const t=await fetch(`${Hr}/test_offline_long.json`).then(m=>m.json());console.debug("Starting Offline MBT Test...",t);const r=t.input_enc[0],i=t.input_dec[0];t.logits[0],r.length;const n=16,a=(r.length-n)/2,s=i.slice(1,n+1),u=await this.predict(r,a,s),l=u.slice(1+n),d=i.slice(n+1);let h=0;for(let m=0;m<d.length;m++)l[m]===d[m]?h++:console.error(`Mismatch at index ${m}: Expected ${d[m]}, got ${l[m]}`);const c=h/d.length*100;if(console.debug("pred beat tokens:",u),console.debug(`OfflineMBT testHintedGeneration accuracy: ${c.toFixed(2)}%`),c<98)throw Error(`OfflineMBT testHintedGeneration failed with accuracy ${c.toFixed(2)}`);console.info("OfflineMBT Passed hinted generation test")}async testSample(){const t=performance.now(),r=await this.predict(Kg),i=this.tokenizer.decodeBeat(r);console.debug("Offline MBT: time to quantize 64 notes:",((performance.now()-t)/1e3).toFixed(3));let n=0;const a=Math.min(r.length,Fr.length);for(let h=0;h<a;h++)r[h]===Fr[h]&&n++;const s=n/Fr.length*100;let u=0;const l=Math.min(i.length,fr.length);for(let h=0;h<l;h++){const[c,m]=i[h],[y,_]=fr[h];c===y&&m===_&&u++}const d=fr.length>0?u/fr.length*100:0;if(console.debug("--- Offline MBT Sanity Check ---"),console.debug(`Token Accuracy: ${s.toFixed(2)}% (${n}/${Fr.length})`),console.debug(`Beat Accuracy:  ${d.toFixed(2)}% (${u}/${fr.length})`),s<98||d<98)throw Error("Greedy sample accuracy test failed.");console.info("OfflineMBT Passed sampling test")}get BOS_TOKEN_ID(){return this.tokenizer.bosToken()}get EOS_TOKEN_ID(){return this.tokenizer.eosToken()}};Bt.initPromise=null;let Yn=Bt;const Kg=[80,88,68,88,56,90,44,89,78,99,76,99,75,100,73,100,37,89,85,88,49,88,75,103,72,103,73,102,69,95,66,89,75,88,76,102,73,102,75,98,68,98,64,88,76,89,78,100,75,101,76,104,63,98,66,88,78,89,80,101,76,100,78,99,64,99,80,89,61,88,81,99,80,102,85,103,66,96,61,89,57,88,78,89,80,99,78,103,85,101,76,98,64,90,56,88,61,88,78,98,76,98,85,100,75,98,61,91,63,88,54,88,76,100,75,97,49,98,85,91,56,92,73,92,64,91,80,98],Fr=[374,345,349,345,349,345,349,345,349,345,355,345,361,345,367,346,349,346,349,346,349,346,349,346,355,346,361,346,367,347,349,347,349,347,349,347,355,347,361,347,367,344,349,344,349,344,349,344,355,344,361,344,367,345,349,345,349,345,349,345,355,345,361,345,367,346,349,346,349,346,349,346,355,346,361,346,367,347,349,347,349,347,349,347,349,347,355,347,361,347,367,344,349,344,349,344,349,344,349,344,355,344,361,344,367,345,349,345,349,345,349,345,349,345,355,345,361,346,349,345,367,346,349,346,349,346,349,346,355],fr=[[1,0],[1,0],[1,0],[1,0],[1,6],[1,12],[1,18],[2,0],[2,0],[2,0],[2,0],[2,6],[2,12],[2,18],[3,0],[3,0],[3,0],[3,6],[3,12],[3,18],[0,0],[0,0],[0,0],[0,6],[0,12],[0,18],[1,0],[1,0],[1,0],[1,6],[1,12],[1,18],[2,0],[2,0],[2,0],[2,6],[2,12],[2,18],[3,0],[3,0],[3,0],[3,0],[3,6],[3,12],[3,18],[0,0],[0,0],[0,0],[0,0],[0,6],[0,12],[0,18],[1,0],[1,0],[1,0],[1,0],[1,6],[1,12],[2,0],[1,18],[2,0],[2,0],[2,0],[2,6]];class Qg{constructor(){this.loaded=!1}async loadAll(){if(console.debug("Loading engines"),this.loaded)return[];this.loaded=!0;let t=[];this.beatTracker=new yg;try{await this.beatTracker.init(),t.push({name:"OnlineMBT",passedTest:!0,enabled:!0})}catch(r){console.debug("online mbt err",r),t.push({name:"OnlineMBT",passedTest:!1,enabled:!0}),this.loaded=!1}this.handSeparator=new Gg,t.push({name:"OnlineHandSeparator",passedTest:!0,enabled:!0}),this.bpTracker=new Yn;try{await this.bpTracker.init(),t.push({name:"OfflineMBT",passedTest:!0,enabled:!0})}catch(r){console.debug("offline mbt err",r),t.push({name:"OfflineMBT",passedTest:!1,enabled:!0}),this.loaded=!1}return t}resetAll(){var t,r;(t=this.beatTracker)==null||t.reset(),(r=this.handSeparator)==null||r.reset()}async disposeAll(){var t;await((t=this.beatTracker)==null?void 0:t.dispose())}isAllLoaded(){return this.loaded}}const Zg=new Qg,Ze=new Lg(Zg);let Qc=Promise.resolve(),Xn=Promise.resolve(),Jn=!1;self.onmessage=e=>{Qc=Qc.then(async()=>{var t;switch(e.data.type){case"trackBeat":((t=e.data.event)==null?void 0:t.velocity)!==void 0&&await Ze.trackBeat(e.data.event,e.data.hint);break;case"transcribeMidi":if(e.data.event==null||e.data.event.velocity===void 0){console.debug("Skipping null midi event:",e.data.event);break}Ze.midiStateUpdate(e.data.event,e.data.downbeatProb),await Ze.onlineTranscription(e.data.event,e.data.beatProb,e.data.downbeatProb),Ze.shouldOfflineRefine()&&!Jn&&Yg();break;case"init":const r=await Ze.init();postMessage({type:"initDone",status:r});break;case"setOfflineStatus":Ze.setOfflineStatus(e.data.status);break;case"reset":Ze.reset(),Xn=Promise.resolve();break;case"dispose":await Ze.dispose();break}}).catch(t=>console.error("High Priority Queue Error:",t))};function Yg(){Jn=!0,Ze.resetPendingCounters(),Xn=Xn.then(async()=>{try{await Ze.offlineTranscription()}catch(e){console.error("Offline Background Error:",e)}finally{Jn=!1}})}})();

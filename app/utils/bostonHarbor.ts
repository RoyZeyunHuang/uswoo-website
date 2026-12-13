/**
 * 首页 Hero「harbor」版式（波士顿隔港天际线）用到的、与这张照片绑定的几何数据。
 * 照片本身在 CMS 里（home → hero.harbor.image / placeholder，天空已离线抠成透明）；
 * 这里只记照片里岸线、天空颜色的位置，换照片时要一起重新量。
 *
 * 坐标都按 2000 × 400 的照片坐标系（照片宽高比 5:1，任意分辨率都按比例换算）。
 */

/** 码头与船只沿岸的水线：[x, y]。水面从这条线以下开始动，线以上的码头、船保持静止 */
export const HARBOR_COAST: readonly (readonly [number, number])[] = [
  [0, 331], [93, 332], [99, 333], [224, 333], [250, 334], [400, 334], [510, 335], [742, 335], [888, 336],
  [1160, 337], [1360, 336], [1366, 337], [1500, 338], [1700, 338], [1790, 337], [1900, 337], [2000, 337]
];

/** 照片里水面开始的位置（占照片高度的比例），与 CSS 里 Y = L − 0.165W 对应 */
export const HARBOR_SHORE = 0.825;

/**
 * 照片原来的天空颜色（按照片高度从上到下）。天空在上传的图里已经透明，
 * 水面倒影仍要映出原来的天空，所以画倒影贴图时先铺这层渐变再叠城市。
 */
export const HARBOR_REFLECTED_SKY: readonly (readonly [number, string])[] = [
  [0, "#cfdcec"], [0.2, "#dbe0e6"], [0.3, "#e1e2e2"], [0.5, "#e9dbce"], [0.7, "#f3cdb5"], [0.8, "#f1c4b1"]
];

/** 水面着色器：移植自设计原型，按 2016-11-12 清晨的潮水与西北风近似出的波纹、倒影与闪光 */
export const HARBOR_VERTEX_SHADER = `attribute vec2 p;varying vec2 uv;void main(){gl_Position=vec4(p,0.,1.);uv=vec2(.5+.5*p.x,.5-.5*p.y);}`;

export const HARBOR_FRAGMENT_SHADER = `precision highp float;
varying vec2 uv;uniform sampler2D photo,reflectedCity;uniform float t;uniform vec2 crop;uniform float slope;
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
float y=uv.y,x=crop.x+crop.y*uv.x;
float v=.825+slope*y/(1.+(slope/.16-1.)*y);
float fade=smoothstep(0.,.055,y);
float farField=smoothstep(.005,.28,y);
float depth=log(1.+4.2*y);
vec2 p=vec2(50.*(x-.455)/(1.+.34*y),32.*depth);
float swell=n(p*vec2(.41,.38)+vec2(-.028*t,-.017*t))-.5;
float phase=.61*p.x+1.86*p.y+3.3*swell+.46*t;
float crossPhase=1.14*p.x-2.53*p.y-2.6*swell+.68*t;
float lift=.55*sin(phase)+.29*sin(crossPhase)+.32*swell;
float slopeY=.56*cos(phase)-.39*cos(crossPhase);
float slopeX=.35*cos(phase)+.31*cos(crossPhase);
p+=vec2(.085*slopeX,.20*lift+.65*swell);
float a=n(p+vec2(.102*t,.046*t))-.5;
float b=n(p*vec2(2.32,2.16)+vec2(.303*t,.082*t)+a*.72)-.5;
float c=n(p*vec2(5.4,4.6)+vec2(.71*t,-.123*t)+b*.57)-.5;
float chop=.46*a+.51*b+.29*c;
float z=.27*slopeY+.8*chop+.19*swell;
float side=.34*slopeX+.6*chop+.20*swell;
vec2 q=vec2(x+.0027*side*fade,v+fade*((.003+.009*y)*z+.0031*lift+.0012*b));
vec2 dx=vec2(.0003,0.);
vec3 detail=(texture2D(photo,q).rgb*2.+texture2D(photo,q+dx).rgb+texture2D(photo,q-dx).rgb)*.25;
vec3 body=mix(vec3(.166,.396,.545),vec3(.018,.266,.397),y);
vec3 sky=vec3(.73,.846,.928);
float sheen=clamp(.286-.135*y+.25*z+.08*swell+.062*c,.04,.82);
vec3 base=mix(detail,mix(body,sky,sheen),fade*(.52+.19*farField));
vec2 r=vec2(x+(.008+.023*y)*side,.823-.60*y+(.056+.37*y)*z+.016*lift);
vec3 refl=texture2D(reflectedCity,r).rgb;
refl+=vec3(.13,.048,.0)*max(0.,refl.r-refl.b);
float fresnel=clamp(.195+.134*farField-.18*y-.11*z,.12,.40);
vec3 col=mix(base,refl,fade*fresnel);
float glint=smoothstep(.32,.53,.54*chop+.44*z+.14*c)*smoothstep(-.25,.46,lift);
col+=fade*(.019*chop+vec3(1.,.94,.80)*glint*.135);
gl_FragColor=vec4(col,1.);}`;

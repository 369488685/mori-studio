import{g as h}from"./engine-DuPHGZn6.js";import{b as m}from"./index-2omtO4w7.js";const g=`"use strict";(()=>{var Lh=Object.create;var ln=Object.defineProperty;var gh=Object.getOwnPropertyDescriptor;var xh=Object.getOwnPropertyNames;var Sh=Object.getPrototypeOf,Ch=Object.prototype.hasOwnProperty;var yh=(e,a,t)=>a in e?ln(e,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):e[a]=t;var ba=(e,a)=>()=>(a||e((a={exports:{}}).exports,a),a.exports);var Ih=(e,a,t,l)=>{if(a&&typeof a=="object"||typeof a=="function")for(let u of xh(a))!Ch.call(e,u)&&u!==t&&ln(e,u,{get:()=>a[u],enumerable:!(l=gh(a,u))||l.enumerable});return e};var De=(e,a,t)=>(t=e!=null?Lh(Sh(e)):{},Ih(a||!e||!e.__esModule?ln(t,"default",{value:e,enumerable:!0}):t,e));var U=(e,a,t)=>yh(e,typeof a!="symbol"?a+"":a,t);var oi=ba(se=>{"use strict";/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */function nn(e,a){var t=e.length;e.push(a);e:for(;0<t;){var l=t-1>>>1,u=e[l];if(0<po(u,a))e[l]=a,e[t]=u,t=l;else break e}}function Aa(e){return e.length===0?null:e[0]}function Lo(e){if(e.length===0)return null;var a=e[0],t=e.pop();if(t!==a){e[0]=t;e:for(var l=0,u=e.length,o=u>>>1;l<o;){var f=2*(l+1)-1,n=e[f],d=f+1,r=e[d];if(0>po(n,t))d<u&&0>po(r,n)?(e[l]=r,e[d]=t,l=d):(e[l]=n,e[f]=t,l=f);else if(d<u&&0>po(r,t))e[l]=r,e[d]=t,l=d;else break e}}return a}function po(e,a){var t=e.sortIndex-a.sortIndex;return t!==0?t:e.id-a.id}se.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(Ks=performance,se.unstable_now=function(){return Ks.now()}):(un=Date,Js=un.now(),se.unstable_now=function(){return un.now()-Js});var Ks,un,Js,Oa=[],lt=[],vh=1,oa=null,Ee=3,dn=!1,$l=!1,eu=!1,sn=!1,ei=typeof setTimeout=="function"?setTimeout:null,ai=typeof clearTimeout=="function"?clearTimeout:null,Ws=typeof setImmediate<"u"?setImmediate:null;function ho(e){for(var a=Aa(lt);a!==null;){if(a.callback===null)Lo(lt);else if(a.startTime<=e)Lo(lt),a.sortIndex=a.expirationTime,nn(Oa,a);else break;a=Aa(lt)}}function rn(e){if(eu=!1,ho(e),!$l)if(Aa(Oa)!==null)$l=!0,ll||(ll=!0,tl());else{var a=Aa(lt);a!==null&&cn(rn,a.startTime-e)}}var ll=!1,au=-1,ti=5,li=-1;function ui(){return sn?!0:!(se.unstable_now()-li<ti)}function on(){if(sn=!1,ll){var e=se.unstable_now();li=e;var a=!0;try{e:{$l=!1,eu&&(eu=!1,ai(au),au=-1),dn=!0;var t=Ee;try{a:{for(ho(e),oa=Aa(Oa);oa!==null&&!(oa.expirationTime>e&&ui());){var l=oa.callback;if(typeof l=="function"){oa.callback=null,Ee=oa.priorityLevel;var u=l(oa.expirationTime<=e);if(e=se.unstable_now(),typeof u=="function"){oa.callback=u,ho(e),a=!0;break a}oa===Aa(Oa)&&Lo(Oa),ho(e)}else Lo(Oa);oa=Aa(Oa)}if(oa!==null)a=!0;else{var o=Aa(lt);o!==null&&cn(rn,o.startTime-e),a=!1}}break e}finally{oa=null,Ee=t,dn=!1}a=void 0}}finally{a?tl():ll=!1}}}var tl;typeof Ws=="function"?tl=function(){Ws(on)}:typeof MessageChannel<"u"?(fn=new MessageChannel,$s=fn.port2,fn.port1.onmessage=on,tl=function(){$s.postMessage(null)}):tl=function(){ei(on,0)};var fn,$s;function cn(e,a){au=ei(function(){e(se.unstable_now())},a)}se.unstable_IdlePriority=5;se.unstable_ImmediatePriority=1;se.unstable_LowPriority=4;se.unstable_NormalPriority=3;se.unstable_Profiling=null;se.unstable_UserBlockingPriority=2;se.unstable_cancelCallback=function(e){e.callback=null};se.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):ti=0<e?Math.floor(1e3/e):5};se.unstable_getCurrentPriorityLevel=function(){return Ee};se.unstable_next=function(e){switch(Ee){case 1:case 2:case 3:var a=3;break;default:a=Ee}var t=Ee;Ee=a;try{return e()}finally{Ee=t}};se.unstable_requestPaint=function(){sn=!0};se.unstable_runWithPriority=function(e,a){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=Ee;Ee=e;try{return a()}finally{Ee=t}};se.unstable_scheduleCallback=function(e,a,t){var l=se.unstable_now();switch(typeof t=="object"&&t!==null?(t=t.delay,t=typeof t=="number"&&0<t?l+t:l):t=l,e){case 1:var u=-1;break;case 2:u=250;break;case 5:u=1073741823;break;case 4:u=1e4;break;default:u=5e3}return u=t+u,e={id:vh++,callback:a,priorityLevel:e,startTime:t,expirationTime:u,sortIndex:-1},t>l?(e.sortIndex=t,nn(lt,e),Aa(Oa)===null&&e===Aa(lt)&&(eu?(ai(au),au=-1):eu=!0,cn(rn,t-l))):(e.sortIndex=u,nn(Oa,e),$l||dn||($l=!0,ll||(ll=!0,tl()))),e};se.unstable_shouldYield=ui;se.unstable_wrapCallback=function(e){var a=Ee;return function(){var t=Ee;Ee=a;try{return e.apply(this,arguments)}finally{Ee=t}}}});var ni=ba((Qx,fi)=>{"use strict";fi.exports=oi()});var xi=ba(N=>{"use strict";/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var hn=Symbol.for("react.transitional.element"),bh=Symbol.for("react.portal"),Ah=Symbol.for("react.fragment"),Mh=Symbol.for("react.strict_mode"),Th=Symbol.for("react.profiler"),Dh=Symbol.for("react.consumer"),wh=Symbol.for("react.context"),Bh=Symbol.for("react.forward_ref"),kh=Symbol.for("react.suspense"),Rh=Symbol.for("react.memo"),ci=Symbol.for("react.lazy"),zh=Symbol.for("react.activity"),di=Symbol.iterator;function Oh(e){return e===null||typeof e!="object"?null:(e=di&&e[di]||e["@@iterator"],typeof e=="function"?e:null)}var mi={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},pi=Object.assign,hi={};function ol(e,a,t){this.props=e,this.context=a,this.refs=hi,this.updater=t||mi}ol.prototype.isReactComponent={};ol.prototype.setState=function(e,a){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,a,"setState")};ol.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Li(){}Li.prototype=ol.prototype;function Ln(e,a,t){this.props=e,this.context=a,this.refs=hi,this.updater=t||mi}var gn=Ln.prototype=new Li;gn.constructor=Ln;pi(gn,ol.prototype);gn.isPureReactComponent=!0;var si=Array.isArray;function pn(){}var oe={H:null,A:null,T:null,S:null},gi=Object.prototype.hasOwnProperty;function xn(e,a,t){var l=t.ref;return{$$typeof:hn,type:e,key:a,ref:l!==void 0?l:null,props:t}}function Uh(e,a){return xn(e.type,a,e.props)}function Sn(e){return typeof e=="object"&&e!==null&&e.$$typeof===hn}function qh(e){var a={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return a[t]})}var ii=/\\/+/g;function mn(e,a){return typeof e=="object"&&e!==null&&e.key!=null?qh(""+e.key):a.toString(36)}function Eh(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(pn,pn):(e.status="pending",e.then(function(a){e.status==="pending"&&(e.status="fulfilled",e.value=a)},function(a){e.status==="pending"&&(e.status="rejected",e.reason=a)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function ul(e,a,t,l,u){var o=typeof e;(o==="undefined"||o==="boolean")&&(e=null);var f=!1;if(e===null)f=!0;else switch(o){case"bigint":case"string":case"number":f=!0;break;case"object":switch(e.$$typeof){case hn:case bh:f=!0;break;case ci:return f=e._init,ul(f(e._payload),a,t,l,u)}}if(f)return u=u(e),f=l===""?"."+mn(e,0):l,si(u)?(t="",f!=null&&(t=f.replace(ii,"$&/")+"/"),ul(u,a,t,"",function(r){return r})):u!=null&&(Sn(u)&&(u=Uh(u,t+(u.key==null||e&&e.key===u.key?"":(""+u.key).replace(ii,"$&/")+"/")+f)),a.push(u)),1;f=0;var n=l===""?".":l+":";if(si(e))for(var d=0;d<e.length;d++)l=e[d],o=n+mn(l,d),f+=ul(l,a,t,o,u);else if(d=Oh(e),typeof d=="function")for(e=d.call(e),d=0;!(l=e.next()).done;)l=l.value,o=n+mn(l,d++),f+=ul(l,a,t,o,u);else if(o==="object"){if(typeof e.then=="function")return ul(Eh(e),a,t,l,u);throw a=String(e),Error("Objects are not valid as a React child (found: "+(a==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":a)+"). If you meant to render a collection of children, use an array instead.")}return f}function go(e,a,t){if(e==null)return e;var l=[],u=0;return ul(e,l,"","",function(o){return a.call(t,o,u++)}),l}function Hh(e){if(e._status===-1){var a=e._result;a=a(),a.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t)},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t)}),e._status===-1&&(e._status=0,e._result=a)}if(e._status===1)return e._result.default;throw e._result}var ri=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var a=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(a))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},Fh={map:go,forEach:function(e,a,t){go(e,function(){a.apply(this,arguments)},t)},count:function(e){var a=0;return go(e,function(){a++}),a},toArray:function(e){return go(e,function(a){return a})||[]},only:function(e){if(!Sn(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};N.Activity=zh;N.Children=Fh;N.Component=ol;N.Fragment=Ah;N.Profiler=Th;N.PureComponent=Ln;N.StrictMode=Mh;N.Suspense=kh;N.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=oe;N.__COMPILER_RUNTIME={__proto__:null,c:function(e){return oe.H.useMemoCache(e)}};N.cache=function(e){return function(){return e.apply(null,arguments)}};N.cacheSignal=function(){return null};N.cloneElement=function(e,a,t){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var l=pi({},e.props),u=e.key;if(a!=null)for(o in a.key!==void 0&&(u=""+a.key),a)!gi.call(a,o)||o==="key"||o==="__self"||o==="__source"||o==="ref"&&a.ref===void 0||(l[o]=a[o]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var f=Array(o),n=0;n<o;n++)f[n]=arguments[n+2];l.children=f}return xn(e.type,u,l)};N.createContext=function(e){return e={$$typeof:wh,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:Dh,_context:e},e};N.createElement=function(e,a,t){var l,u={},o=null;if(a!=null)for(l in a.key!==void 0&&(o=""+a.key),a)gi.call(a,l)&&l!=="key"&&l!=="__self"&&l!=="__source"&&(u[l]=a[l]);var f=arguments.length-2;if(f===1)u.children=t;else if(1<f){for(var n=Array(f),d=0;d<f;d++)n[d]=arguments[d+2];u.children=n}if(e&&e.defaultProps)for(l in f=e.defaultProps,f)u[l]===void 0&&(u[l]=f[l]);return xn(e,o,u)};N.createRef=function(){return{current:null}};N.forwardRef=function(e){return{$$typeof:Bh,render:e}};N.isValidElement=Sn;N.lazy=function(e){return{$$typeof:ci,_payload:{_status:-1,_result:e},_init:Hh}};N.memo=function(e,a){return{$$typeof:Rh,type:e,compare:a===void 0?null:a}};N.startTransition=function(e){var a=oe.T,t={};oe.T=t;try{var l=e(),u=oe.S;u!==null&&u(t,l),typeof l=="object"&&l!==null&&typeof l.then=="function"&&l.then(pn,ri)}catch(o){ri(o)}finally{a!==null&&t.types!==null&&(a.types=t.types),oe.T=a}};N.unstable_useCacheRefresh=function(){return oe.H.useCacheRefresh()};N.use=function(e){return oe.H.use(e)};N.useActionState=function(e,a,t){return oe.H.useActionState(e,a,t)};N.useCallback=function(e,a){return oe.H.useCallback(e,a)};N.useContext=function(e){return oe.H.useContext(e)};N.useDebugValue=function(){};N.useDeferredValue=function(e,a){return oe.H.useDeferredValue(e,a)};N.useEffect=function(e,a){return oe.H.useEffect(e,a)};N.useEffectEvent=function(e){return oe.H.useEffectEvent(e)};N.useId=function(){return oe.H.useId()};N.useImperativeHandle=function(e,a,t){return oe.H.useImperativeHandle(e,a,t)};N.useInsertionEffect=function(e,a){return oe.H.useInsertionEffect(e,a)};N.useLayoutEffect=function(e,a){return oe.H.useLayoutEffect(e,a)};N.useMemo=function(e,a){return oe.H.useMemo(e,a)};N.useOptimistic=function(e,a){return oe.H.useOptimistic(e,a)};N.useReducer=function(e,a,t){return oe.H.useReducer(e,a,t)};N.useRef=function(e){return oe.H.useRef(e)};N.useState=function(e){return oe.H.useState(e)};N.useSyncExternalStore=function(e,a,t){return oe.H.useSyncExternalStore(e,a,t)};N.useTransition=function(){return oe.H.useTransition()};N.version="19.2.5"});var Ua=ba((jx,Si)=>{"use strict";Si.exports=xi()});var yi=ba(Fe=>{"use strict";/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Nh=Ua();function Ci(e){var a="https://react.dev/errors/"+e;if(1<arguments.length){a+="?args[]="+encodeURIComponent(arguments[1]);for(var t=2;t<arguments.length;t++)a+="&args[]="+encodeURIComponent(arguments[t])}return"Minified React error #"+e+"; visit "+a+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function ut(){}var He={d:{f:ut,r:function(){throw Error(Ci(522))},D:ut,C:ut,L:ut,m:ut,X:ut,S:ut,M:ut},p:0,findDOMNode:null},Gh=Symbol.for("react.portal");function _h(e,a,t){var l=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Gh,key:l==null?null:""+l,children:e,containerInfo:a,implementation:t}}var tu=Nh.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function xo(e,a){if(e==="font")return"";if(typeof a=="string")return a==="use-credentials"?a:""}Fe.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=He;Fe.createPortal=function(e,a){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!a||a.nodeType!==1&&a.nodeType!==9&&a.nodeType!==11)throw Error(Ci(299));return _h(e,a,null,t)};Fe.flushSync=function(e){var a=tu.T,t=He.p;try{if(tu.T=null,He.p=2,e)return e()}finally{tu.T=a,He.p=t,He.d.f()}};Fe.preconnect=function(e,a){typeof e=="string"&&(a?(a=a.crossOrigin,a=typeof a=="string"?a==="use-credentials"?a:"":void 0):a=null,He.d.C(e,a))};Fe.prefetchDNS=function(e){typeof e=="string"&&He.d.D(e)};Fe.preinit=function(e,a){if(typeof e=="string"&&a&&typeof a.as=="string"){var t=a.as,l=xo(t,a.crossOrigin),u=typeof a.integrity=="string"?a.integrity:void 0,o=typeof a.fetchPriority=="string"?a.fetchPriority:void 0;t==="style"?He.d.S(e,typeof a.precedence=="string"?a.precedence:void 0,{crossOrigin:l,integrity:u,fetchPriority:o}):t==="script"&&He.d.X(e,{crossOrigin:l,integrity:u,fetchPriority:o,nonce:typeof a.nonce=="string"?a.nonce:void 0})}};Fe.preinitModule=function(e,a){if(typeof e=="string")if(typeof a=="object"&&a!==null){if(a.as==null||a.as==="script"){var t=xo(a.as,a.crossOrigin);He.d.M(e,{crossOrigin:t,integrity:typeof a.integrity=="string"?a.integrity:void 0,nonce:typeof a.nonce=="string"?a.nonce:void 0})}}else a==null&&He.d.M(e)};Fe.preload=function(e,a){if(typeof e=="string"&&typeof a=="object"&&a!==null&&typeof a.as=="string"){var t=a.as,l=xo(t,a.crossOrigin);He.d.L(e,t,{crossOrigin:l,integrity:typeof a.integrity=="string"?a.integrity:void 0,nonce:typeof a.nonce=="string"?a.nonce:void 0,type:typeof a.type=="string"?a.type:void 0,fetchPriority:typeof a.fetchPriority=="string"?a.fetchPriority:void 0,referrerPolicy:typeof a.referrerPolicy=="string"?a.referrerPolicy:void 0,imageSrcSet:typeof a.imageSrcSet=="string"?a.imageSrcSet:void 0,imageSizes:typeof a.imageSizes=="string"?a.imageSizes:void 0,media:typeof a.media=="string"?a.media:void 0})}};Fe.preloadModule=function(e,a){if(typeof e=="string")if(a){var t=xo(a.as,a.crossOrigin);He.d.m(e,{as:typeof a.as=="string"&&a.as!=="script"?a.as:void 0,crossOrigin:t,integrity:typeof a.integrity=="string"?a.integrity:void 0})}else He.d.m(e)};Fe.requestFormReset=function(e){He.d.r(e)};Fe.unstable_batchedUpdates=function(e,a){return e(a)};Fe.useFormState=function(e,a,t){return tu.H.useFormState(e,a,t)};Fe.useFormStatus=function(){return tu.H.useHostTransitionStatus()};Fe.version="19.2.5"});var bi=ba((Kx,vi)=>{"use strict";function Ii(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Ii)}catch(e){console.error(e)}}Ii(),vi.exports=yi()});var qp=ba(Vf=>{"use strict";/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ie=ni(),Kr=Ua(),Ph=bi();function I(e){var a="https://react.dev/errors/"+e;if(1<arguments.length){a+="?args[]="+encodeURIComponent(arguments[1]);for(var t=2;t<arguments.length;t++)a+="&args[]="+encodeURIComponent(arguments[t])}return"Minified React error #"+e+"; visit "+a+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Jr(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function _u(e){var a=e,t=e;if(e.alternate)for(;a.return;)a=a.return;else{e=a;do a=e,(a.flags&4098)!==0&&(t=a.return),e=a.return;while(e)}return a.tag===3?t:null}function Wr(e){if(e.tag===13){var a=e.memoizedState;if(a===null&&(e=e.alternate,e!==null&&(a=e.memoizedState)),a!==null)return a.dehydrated}return null}function $r(e){if(e.tag===31){var a=e.memoizedState;if(a===null&&(e=e.alternate,e!==null&&(a=e.memoizedState)),a!==null)return a.dehydrated}return null}function Ai(e){if(_u(e)!==e)throw Error(I(188))}function Vh(e){var a=e.alternate;if(!a){if(a=_u(e),a===null)throw Error(I(188));return a!==e?null:e}for(var t=e,l=a;;){var u=t.return;if(u===null)break;var o=u.alternate;if(o===null){if(l=u.return,l!==null){t=l;continue}break}if(u.child===o.child){for(o=u.child;o;){if(o===t)return Ai(u),e;if(o===l)return Ai(u),a;o=o.sibling}throw Error(I(188))}if(t.return!==l.return)t=u,l=o;else{for(var f=!1,n=u.child;n;){if(n===t){f=!0,t=u,l=o;break}if(n===l){f=!0,l=u,t=o;break}n=n.sibling}if(!f){for(n=o.child;n;){if(n===t){f=!0,t=o,l=u;break}if(n===l){f=!0,l=o,t=u;break}n=n.sibling}if(!f)throw Error(I(189))}}if(t.alternate!==l)throw Error(I(190))}if(t.tag!==3)throw Error(I(188));return t.stateNode.current===t?e:a}function ec(e){var a=e.tag;if(a===5||a===26||a===27||a===6)return e;for(e=e.child;e!==null;){if(a=ec(e),a!==null)return a;e=e.sibling}return null}var de=Object.assign,Xh=Symbol.for("react.element"),So=Symbol.for("react.transitional.element"),iu=Symbol.for("react.portal"),rl=Symbol.for("react.fragment"),ac=Symbol.for("react.strict_mode"),$n=Symbol.for("react.profiler"),tc=Symbol.for("react.consumer"),Pa=Symbol.for("react.context"),jd=Symbol.for("react.forward_ref"),ed=Symbol.for("react.suspense"),ad=Symbol.for("react.suspense_list"),Zd=Symbol.for("react.memo"),ot=Symbol.for("react.lazy");Symbol.for("react.scope");var td=Symbol.for("react.activity");Symbol.for("react.legacy_hidden");Symbol.for("react.tracing_marker");var Qh=Symbol.for("react.memo_cache_sentinel");Symbol.for("react.view_transition");var Mi=Symbol.iterator;function lu(e){return e===null||typeof e!="object"?null:(e=Mi&&e[Mi]||e["@@iterator"],typeof e=="function"?e:null)}var Yh=Symbol.for("react.client.reference");function ld(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===Yh?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case rl:return"Fragment";case $n:return"Profiler";case ac:return"StrictMode";case ed:return"Suspense";case ad:return"SuspenseList";case td:return"Activity"}if(typeof e=="object")switch(e.$$typeof){case iu:return"Portal";case Pa:return e.displayName||"Context";case tc:return(e._context.displayName||"Context")+".Consumer";case jd:var a=e.render;return e=e.displayName,e||(e=a.displayName||a.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Zd:return a=e.displayName||null,a!==null?a:ld(e.type)||"Memo";case ot:a=e._payload,e=e._init;try{return ld(e(a))}catch{}}return null}var ru=Array.isArray,q=Kr.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,j=Ph.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Et={pending:!1,data:null,method:null,action:null},ud=[],cl=-1;function Ba(e){return{current:e}}function Ae(e){0>cl||(e.current=ud[cl],ud[cl]=null,cl--)}function le(e,a){cl++,ud[cl]=e.current,e.current=a}var wa=Ba(null),Du=Ba(null),Lt=Ba(null),Wo=Ba(null);function $o(e,a){switch(le(Lt,a),le(Du,e),le(wa,null),a.nodeType){case 9:case 11:e=(e=a.documentElement)&&(e=e.namespaceURI)?zr(e):0;break;default:if(e=a.tagName,a=a.namespaceURI)a=zr(a),e=Ip(a,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}Ae(wa),le(wa,e)}function Bl(){Ae(wa),Ae(Du),Ae(Lt)}function od(e){e.memoizedState!==null&&le(Wo,e);var a=wa.current,t=Ip(a,e.type);a!==t&&(le(Du,e),le(wa,t))}function ef(e){Du.current===e&&(Ae(wa),Ae(Du)),Wo.current===e&&(Ae(Wo),Fu._currentValue=Et)}var Cn,Ti;function zt(e){if(Cn===void 0)try{throw Error()}catch(t){var a=t.stack.trim().match(/\\n( *(at )?)/);Cn=a&&a[1]||"",Ti=-1<t.stack.indexOf(\`
    at\`)?" (<anonymous>)":-1<t.stack.indexOf("@")?"@unknown:0:0":""}return\`
\`+Cn+e+Ti}var yn=!1;function In(e,a){if(!e||yn)return"";yn=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var l={DetermineComponentFrameRoot:function(){try{if(a){var x=function(){throw Error()};if(Object.defineProperty(x.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(x,[])}catch(m){var h=m}Reflect.construct(e,[],x)}else{try{x.call()}catch(m){h=m}e.call(x.prototype)}}else{try{throw Error()}catch(m){h=m}(x=e())&&typeof x.catch=="function"&&x.catch(function(){})}}catch(m){if(m&&h&&typeof m.stack=="string")return[m.stack,h.stack]}return[null,null]}};l.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(l.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(l.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var o=l.DetermineComponentFrameRoot(),f=o[0],n=o[1];if(f&&n){var d=f.split(\`
\`),r=n.split(\`
\`);for(u=l=0;l<d.length&&!d[l].includes("DetermineComponentFrameRoot");)l++;for(;u<r.length&&!r[u].includes("DetermineComponentFrameRoot");)u++;if(l===d.length||u===r.length)for(l=d.length-1,u=r.length-1;1<=l&&0<=u&&d[l]!==r[u];)u--;for(;1<=l&&0<=u;l--,u--)if(d[l]!==r[u]){if(l!==1||u!==1)do if(l--,u--,0>u||d[l]!==r[u]){var s=\`
\`+d[l].replace(" at new "," at ");return e.displayName&&s.includes("<anonymous>")&&(s=s.replace("<anonymous>",e.displayName)),s}while(1<=l&&0<=u);break}}}finally{yn=!1,Error.prepareStackTrace=t}return(t=e?e.displayName||e.name:"")?zt(t):""}function jh(e,a){switch(e.tag){case 26:case 27:case 5:return zt(e.type);case 16:return zt("Lazy");case 13:return e.child!==a&&a!==null?zt("Suspense Fallback"):zt("Suspense");case 19:return zt("SuspenseList");case 0:case 15:return In(e.type,!1);case 11:return In(e.type.render,!1);case 1:return In(e.type,!0);case 31:return zt("Activity");default:return""}}function Di(e){try{var a="",t=null;do a+=jh(e,t),t=e,e=e.return;while(e);return a}catch(l){return\`
Error generating stack: \`+l.message+\`
\`+l.stack}}var fd=Object.prototype.hasOwnProperty,Kd=Ie.unstable_scheduleCallback,vn=Ie.unstable_cancelCallback,Zh=Ie.unstable_shouldYield,Kh=Ie.unstable_requestPaint,We=Ie.unstable_now,Jh=Ie.unstable_getCurrentPriorityLevel,lc=Ie.unstable_ImmediatePriority,uc=Ie.unstable_UserBlockingPriority,af=Ie.unstable_NormalPriority,Wh=Ie.unstable_LowPriority,oc=Ie.unstable_IdlePriority,$h=Ie.log,eL=Ie.unstable_setDisableYieldValue,Pu=null,$e=null;function rt(e){if(typeof $h=="function"&&eL(e),$e&&typeof $e.setStrictMode=="function")try{$e.setStrictMode(Pu,e)}catch{}}var ea=Math.clz32?Math.clz32:lL,aL=Math.log,tL=Math.LN2;function lL(e){return e>>>=0,e===0?32:31-(aL(e)/tL|0)|0}var Co=256,yo=262144,Io=4194304;function Ot(e){var a=e&42;if(a!==0)return a;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function Df(e,a,t){var l=e.pendingLanes;if(l===0)return 0;var u=0,o=e.suspendedLanes,f=e.pingedLanes;e=e.warmLanes;var n=l&134217727;return n!==0?(l=n&~o,l!==0?u=Ot(l):(f&=n,f!==0?u=Ot(f):t||(t=n&~e,t!==0&&(u=Ot(t))))):(n=l&~o,n!==0?u=Ot(n):f!==0?u=Ot(f):t||(t=l&~e,t!==0&&(u=Ot(t)))),u===0?0:a!==0&&a!==u&&(a&o)===0&&(o=u&-u,t=a&-a,o>=t||o===32&&(t&4194048)!==0)?a:u}function Vu(e,a){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&a)===0}function uL(e,a){switch(e){case 1:case 2:case 4:case 8:case 64:return a+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return a+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function fc(){var e=Io;return Io<<=1,(Io&62914560)===0&&(Io=4194304),e}function bn(e){for(var a=[],t=0;31>t;t++)a.push(e);return a}function Xu(e,a){e.pendingLanes|=a,a!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function oL(e,a,t,l,u,o){var f=e.pendingLanes;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=t,e.entangledLanes&=t,e.errorRecoveryDisabledLanes&=t,e.shellSuspendCounter=0;var n=e.entanglements,d=e.expirationTimes,r=e.hiddenUpdates;for(t=f&~t;0<t;){var s=31-ea(t),x=1<<s;n[s]=0,d[s]=-1;var h=r[s];if(h!==null)for(r[s]=null,s=0;s<h.length;s++){var m=h[s];m!==null&&(m.lane&=-536870913)}t&=~x}l!==0&&nc(e,l,0),o!==0&&u===0&&e.tag!==0&&(e.suspendedLanes|=o&~(f&~a))}function nc(e,a,t){e.pendingLanes|=a,e.suspendedLanes&=~a;var l=31-ea(a);e.entangledLanes|=a,e.entanglements[l]=e.entanglements[l]|1073741824|t&261930}function dc(e,a){var t=e.entangledLanes|=a;for(e=e.entanglements;t;){var l=31-ea(t),u=1<<l;u&a|e[l]&a&&(e[l]|=a),t&=~u}}function sc(e,a){var t=a&-a;return t=(t&42)!==0?1:Jd(t),(t&(e.suspendedLanes|a))!==0?0:t}function Jd(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function Wd(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function ic(){var e=j.p;return e!==0?e:(e=window.event,e===void 0?32:zp(e.type))}function wi(e,a){var t=j.p;try{return j.p=e,a()}finally{j.p=t}}var wt=Math.random().toString(36).slice(2),Be="__reactFiber$"+wt,Qe="__reactProps$"+wt,Gl="__reactContainer$"+wt,nd="__reactEvents$"+wt,fL="__reactListeners$"+wt,nL="__reactHandles$"+wt,Bi="__reactResources$"+wt,Qu="__reactMarker$"+wt;function $d(e){delete e[Be],delete e[Qe],delete e[nd],delete e[fL],delete e[nL]}function ml(e){var a=e[Be];if(a)return a;for(var t=e.parentNode;t;){if(a=t[Gl]||t[Be]){if(t=a.alternate,a.child!==null||t!==null&&t.child!==null)for(e=Hr(e);e!==null;){if(t=e[Be])return t;e=Hr(e)}return a}e=t,t=e.parentNode}return null}function _l(e){if(e=e[Be]||e[Gl]){var a=e.tag;if(a===5||a===6||a===13||a===31||a===26||a===27||a===3)return e}return null}function cu(e){var a=e.tag;if(a===5||a===26||a===27||a===6)return e.stateNode;throw Error(I(33))}function vl(e){var a=e[Bi];return a||(a=e[Bi]={hoistableStyles:new Map,hoistableScripts:new Map}),a}function be(e){e[Qu]=!0}var rc=new Set,cc={};function Yt(e,a){kl(e,a),kl(e+"Capture",a)}function kl(e,a){for(cc[e]=a,e=0;e<a.length;e++)rc.add(a[e])}var dL=RegExp("^[:A-Z_a-z\\\\u00C0-\\\\u00D6\\\\u00D8-\\\\u00F6\\\\u00F8-\\\\u02FF\\\\u0370-\\\\u037D\\\\u037F-\\\\u1FFF\\\\u200C-\\\\u200D\\\\u2070-\\\\u218F\\\\u2C00-\\\\u2FEF\\\\u3001-\\\\uD7FF\\\\uF900-\\\\uFDCF\\\\uFDF0-\\\\uFFFD][:A-Z_a-z\\\\u00C0-\\\\u00D6\\\\u00D8-\\\\u00F6\\\\u00F8-\\\\u02FF\\\\u0370-\\\\u037D\\\\u037F-\\\\u1FFF\\\\u200C-\\\\u200D\\\\u2070-\\\\u218F\\\\u2C00-\\\\u2FEF\\\\u3001-\\\\uD7FF\\\\uF900-\\\\uFDCF\\\\uFDF0-\\\\uFFFD\\\\-.0-9\\\\u00B7\\\\u0300-\\\\u036F\\\\u203F-\\\\u2040]*$"),ki={},Ri={};function sL(e){return fd.call(Ri,e)?!0:fd.call(ki,e)?!1:dL.test(e)?Ri[e]=!0:(ki[e]=!0,!1)}function Eo(e,a,t){if(sL(a))if(t===null)e.removeAttribute(a);else{switch(typeof t){case"undefined":case"function":case"symbol":e.removeAttribute(a);return;case"boolean":var l=a.toLowerCase().slice(0,5);if(l!=="data-"&&l!=="aria-"){e.removeAttribute(a);return}}e.setAttribute(a,""+t)}}function vo(e,a,t){if(t===null)e.removeAttribute(a);else{switch(typeof t){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}e.setAttribute(a,""+t)}}function qa(e,a,t,l){if(l===null)e.removeAttribute(t);else{switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttributeNS(a,t,""+l)}}function na(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function mc(e){var a=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(a==="checkbox"||a==="radio")}function iL(e,a,t){var l=Object.getOwnPropertyDescriptor(e.constructor.prototype,a);if(!e.hasOwnProperty(a)&&typeof l<"u"&&typeof l.get=="function"&&typeof l.set=="function"){var u=l.get,o=l.set;return Object.defineProperty(e,a,{configurable:!0,get:function(){return u.call(this)},set:function(f){t=""+f,o.call(this,f)}}),Object.defineProperty(e,a,{enumerable:l.enumerable}),{getValue:function(){return t},setValue:function(f){t=""+f},stopTracking:function(){e._valueTracker=null,delete e[a]}}}}function dd(e){if(!e._valueTracker){var a=mc(e)?"checked":"value";e._valueTracker=iL(e,a,""+e[a])}}function pc(e){if(!e)return!1;var a=e._valueTracker;if(!a)return!0;var t=a.getValue(),l="";return e&&(l=mc(e)?e.checked?"true":"false":e.value),e=l,e!==t?(a.setValue(e),!0):!1}function tf(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}var rL=/[\\n"\\\\]/g;function ia(e){return e.replace(rL,function(a){return"\\\\"+a.charCodeAt(0).toString(16)+" "})}function sd(e,a,t,l,u,o,f,n){e.name="",f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"?e.type=f:e.removeAttribute("type"),a!=null?f==="number"?(a===0&&e.value===""||e.value!=a)&&(e.value=""+na(a)):e.value!==""+na(a)&&(e.value=""+na(a)):f!=="submit"&&f!=="reset"||e.removeAttribute("value"),a!=null?id(e,f,na(a)):t!=null?id(e,f,na(t)):l!=null&&e.removeAttribute("value"),u==null&&o!=null&&(e.defaultChecked=!!o),u!=null&&(e.checked=u&&typeof u!="function"&&typeof u!="symbol"),n!=null&&typeof n!="function"&&typeof n!="symbol"&&typeof n!="boolean"?e.name=""+na(n):e.removeAttribute("name")}function hc(e,a,t,l,u,o,f,n){if(o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"&&(e.type=o),a!=null||t!=null){if(!(o!=="submit"&&o!=="reset"||a!=null)){dd(e);return}t=t!=null?""+na(t):"",a=a!=null?""+na(a):t,n||a===e.value||(e.value=a),e.defaultValue=a}l=l??u,l=typeof l!="function"&&typeof l!="symbol"&&!!l,e.checked=n?e.checked:!!l,e.defaultChecked=!!l,f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(e.name=f),dd(e)}function id(e,a,t){a==="number"&&tf(e.ownerDocument)===e||e.defaultValue===""+t||(e.defaultValue=""+t)}function bl(e,a,t,l){if(e=e.options,a){a={};for(var u=0;u<t.length;u++)a["$"+t[u]]=!0;for(t=0;t<e.length;t++)u=a.hasOwnProperty("$"+e[t].value),e[t].selected!==u&&(e[t].selected=u),u&&l&&(e[t].defaultSelected=!0)}else{for(t=""+na(t),a=null,u=0;u<e.length;u++){if(e[u].value===t){e[u].selected=!0,l&&(e[u].defaultSelected=!0);return}a!==null||e[u].disabled||(a=e[u])}a!==null&&(a.selected=!0)}}function Lc(e,a,t){if(a!=null&&(a=""+na(a),a!==e.value&&(e.value=a),t==null)){e.defaultValue!==a&&(e.defaultValue=a);return}e.defaultValue=t!=null?""+na(t):""}function gc(e,a,t,l){if(a==null){if(l!=null){if(t!=null)throw Error(I(92));if(ru(l)){if(1<l.length)throw Error(I(93));l=l[0]}t=l}t==null&&(t=""),a=t}t=na(a),e.defaultValue=t,l=e.textContent,l===t&&l!==""&&l!==null&&(e.value=l),dd(e)}function Rl(e,a){if(a){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=a;return}}e.textContent=a}var cL=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function zi(e,a,t){var l=a.indexOf("--")===0;t==null||typeof t=="boolean"||t===""?l?e.setProperty(a,""):a==="float"?e.cssFloat="":e[a]="":l?e.setProperty(a,t):typeof t!="number"||t===0||cL.has(a)?a==="float"?e.cssFloat=t:e[a]=(""+t).trim():e[a]=t+"px"}function xc(e,a,t){if(a!=null&&typeof a!="object")throw Error(I(62));if(e=e.style,t!=null){for(var l in t)!t.hasOwnProperty(l)||a!=null&&a.hasOwnProperty(l)||(l.indexOf("--")===0?e.setProperty(l,""):l==="float"?e.cssFloat="":e[l]="");for(var u in a)l=a[u],a.hasOwnProperty(u)&&t[u]!==l&&zi(e,u,l)}else for(var o in a)a.hasOwnProperty(o)&&zi(e,o,a[o])}function es(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var mL=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),pL=/^[\\u0000-\\u001F ]*j[\\r\\n\\t]*a[\\r\\n\\t]*v[\\r\\n\\t]*a[\\r\\n\\t]*s[\\r\\n\\t]*c[\\r\\n\\t]*r[\\r\\n\\t]*i[\\r\\n\\t]*p[\\r\\n\\t]*t[\\r\\n\\t]*:/i;function Ho(e){return pL.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function Va(){}var rd=null;function as(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var pl=null,Al=null;function Oi(e){var a=_l(e);if(a&&(e=a.stateNode)){var t=e[Qe]||null;e:switch(e=a.stateNode,a.type){case"input":if(sd(e,t.value,t.defaultValue,t.defaultValue,t.checked,t.defaultChecked,t.type,t.name),a=t.name,t.type==="radio"&&a!=null){for(t=e;t.parentNode;)t=t.parentNode;for(t=t.querySelectorAll('input[name="'+ia(""+a)+'"][type="radio"]'),a=0;a<t.length;a++){var l=t[a];if(l!==e&&l.form===e.form){var u=l[Qe]||null;if(!u)throw Error(I(90));sd(l,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(a=0;a<t.length;a++)l=t[a],l.form===e.form&&pc(l)}break e;case"textarea":Lc(e,t.value,t.defaultValue);break e;case"select":a=t.value,a!=null&&bl(e,!!t.multiple,a,!1)}}}var An=!1;function Sc(e,a,t){if(An)return e(a,t);An=!0;try{var l=e(a);return l}finally{if(An=!1,(pl!==null||Al!==null)&&(Nf(),pl&&(a=pl,e=Al,Al=pl=null,Oi(a),e)))for(a=0;a<e.length;a++)Oi(e[a])}}function wu(e,a){var t=e.stateNode;if(t===null)return null;var l=t[Qe]||null;if(l===null)return null;t=l[a];e:switch(a){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(l=!l.disabled)||(e=e.type,l=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!l;break e;default:e=!1}if(e)return null;if(t&&typeof t!="function")throw Error(I(231,a,typeof t));return t}var Za=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),cd=!1;if(Za)try{fl={},Object.defineProperty(fl,"passive",{get:function(){cd=!0}}),window.addEventListener("test",fl,fl),window.removeEventListener("test",fl,fl)}catch{cd=!1}var fl,ct=null,ts=null,Fo=null;function Cc(){if(Fo)return Fo;var e,a=ts,t=a.length,l,u="value"in ct?ct.value:ct.textContent,o=u.length;for(e=0;e<t&&a[e]===u[e];e++);var f=t-e;for(l=1;l<=f&&a[t-l]===u[o-l];l++);return Fo=u.slice(e,1<l?1-l:void 0)}function No(e){var a=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&a===13&&(e=13)):e=a,e===10&&(e=13),32<=e||e===13?e:0}function bo(){return!0}function Ui(){return!1}function Ye(e){function a(t,l,u,o,f){this._reactName=t,this._targetInst=u,this.type=l,this.nativeEvent=o,this.target=f,this.currentTarget=null;for(var n in e)e.hasOwnProperty(n)&&(t=e[n],this[n]=t?t(o):o[n]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?bo:Ui,this.isPropagationStopped=Ui,this}return de(a.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=bo)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=bo)},persist:function(){},isPersistent:bo}),a}var jt={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},wf=Ye(jt),Yu=de({},jt,{view:0,detail:0}),hL=Ye(Yu),Mn,Tn,uu,Bf=de({},Yu,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ls,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==uu&&(uu&&e.type==="mousemove"?(Mn=e.screenX-uu.screenX,Tn=e.screenY-uu.screenY):Tn=Mn=0,uu=e),Mn)},movementY:function(e){return"movementY"in e?e.movementY:Tn}}),qi=Ye(Bf),LL=de({},Bf,{dataTransfer:0}),gL=Ye(LL),xL=de({},Yu,{relatedTarget:0}),Dn=Ye(xL),SL=de({},jt,{animationName:0,elapsedTime:0,pseudoElement:0}),CL=Ye(SL),yL=de({},jt,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),IL=Ye(yL),vL=de({},jt,{data:0}),Ei=Ye(vL),bL={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},AL={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},ML={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function TL(e){var a=this.nativeEvent;return a.getModifierState?a.getModifierState(e):(e=ML[e])?!!a[e]:!1}function ls(){return TL}var DL=de({},Yu,{key:function(e){if(e.key){var a=bL[e.key]||e.key;if(a!=="Unidentified")return a}return e.type==="keypress"?(e=No(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?AL[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ls,charCode:function(e){return e.type==="keypress"?No(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?No(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),wL=Ye(DL),BL=de({},Bf,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Hi=Ye(BL),kL=de({},Yu,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ls}),RL=Ye(kL),zL=de({},jt,{propertyName:0,elapsedTime:0,pseudoElement:0}),OL=Ye(zL),UL=de({},Bf,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),qL=Ye(UL),EL=de({},jt,{newState:0,oldState:0}),HL=Ye(EL),FL=[9,13,27,32],us=Za&&"CompositionEvent"in window,hu=null;Za&&"documentMode"in document&&(hu=document.documentMode);var NL=Za&&"TextEvent"in window&&!hu,yc=Za&&(!us||hu&&8<hu&&11>=hu),Fi=" ",Ni=!1;function Ic(e,a){switch(e){case"keyup":return FL.indexOf(a.keyCode)!==-1;case"keydown":return a.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function vc(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var hl=!1;function GL(e,a){switch(e){case"compositionend":return vc(a);case"keypress":return a.which!==32?null:(Ni=!0,Fi);case"textInput":return e=a.data,e===Fi&&Ni?null:e;default:return null}}function _L(e,a){if(hl)return e==="compositionend"||!us&&Ic(e,a)?(e=Cc(),Fo=ts=ct=null,hl=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(a.ctrlKey||a.altKey||a.metaKey)||a.ctrlKey&&a.altKey){if(a.char&&1<a.char.length)return a.char;if(a.which)return String.fromCharCode(a.which)}return null;case"compositionend":return yc&&a.locale!=="ko"?null:a.data;default:return null}}var PL={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Gi(e){var a=e&&e.nodeName&&e.nodeName.toLowerCase();return a==="input"?!!PL[e.type]:a==="textarea"}function bc(e,a,t,l){pl?Al?Al.push(l):Al=[l]:pl=l,a=yf(a,"onChange"),0<a.length&&(t=new wf("onChange","change",null,t,l),e.push({event:t,listeners:a}))}var Lu=null,Bu=null;function VL(e){Sp(e,0)}function kf(e){var a=cu(e);if(pc(a))return e}function _i(e,a){if(e==="change")return a}var Ac=!1;Za&&(Za?(Mo="oninput"in document,Mo||(wn=document.createElement("div"),wn.setAttribute("oninput","return;"),Mo=typeof wn.oninput=="function"),Ao=Mo):Ao=!1,Ac=Ao&&(!document.documentMode||9<document.documentMode));var Ao,Mo,wn;function Pi(){Lu&&(Lu.detachEvent("onpropertychange",Mc),Bu=Lu=null)}function Mc(e){if(e.propertyName==="value"&&kf(Bu)){var a=[];bc(a,Bu,e,as(e)),Sc(VL,a)}}function XL(e,a,t){e==="focusin"?(Pi(),Lu=a,Bu=t,Lu.attachEvent("onpropertychange",Mc)):e==="focusout"&&Pi()}function QL(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return kf(Bu)}function YL(e,a){if(e==="click")return kf(a)}function jL(e,a){if(e==="input"||e==="change")return kf(a)}function ZL(e,a){return e===a&&(e!==0||1/e===1/a)||e!==e&&a!==a}var ta=typeof Object.is=="function"?Object.is:ZL;function ku(e,a){if(ta(e,a))return!0;if(typeof e!="object"||e===null||typeof a!="object"||a===null)return!1;var t=Object.keys(e),l=Object.keys(a);if(t.length!==l.length)return!1;for(l=0;l<t.length;l++){var u=t[l];if(!fd.call(a,u)||!ta(e[u],a[u]))return!1}return!0}function Vi(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Xi(e,a){var t=Vi(e);e=0;for(var l;t;){if(t.nodeType===3){if(l=e+t.textContent.length,e<=a&&l>=a)return{node:t,offset:a-e};e=l}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Vi(t)}}function Tc(e,a){return e&&a?e===a?!0:e&&e.nodeType===3?!1:a&&a.nodeType===3?Tc(e,a.parentNode):"contains"in e?e.contains(a):e.compareDocumentPosition?!!(e.compareDocumentPosition(a)&16):!1:!1}function Dc(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var a=tf(e.document);a instanceof e.HTMLIFrameElement;){try{var t=typeof a.contentWindow.location.href=="string"}catch{t=!1}if(t)e=a.contentWindow;else break;a=tf(e.document)}return a}function os(e){var a=e&&e.nodeName&&e.nodeName.toLowerCase();return a&&(a==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||a==="textarea"||e.contentEditable==="true")}var KL=Za&&"documentMode"in document&&11>=document.documentMode,Ll=null,md=null,gu=null,pd=!1;function Qi(e,a,t){var l=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;pd||Ll==null||Ll!==tf(l)||(l=Ll,"selectionStart"in l&&os(l)?l={start:l.selectionStart,end:l.selectionEnd}:(l=(l.ownerDocument&&l.ownerDocument.defaultView||window).getSelection(),l={anchorNode:l.anchorNode,anchorOffset:l.anchorOffset,focusNode:l.focusNode,focusOffset:l.focusOffset}),gu&&ku(gu,l)||(gu=l,l=yf(md,"onSelect"),0<l.length&&(a=new wf("onSelect","select",null,a,t),e.push({event:a,listeners:l}),a.target=Ll)))}function Rt(e,a){var t={};return t[e.toLowerCase()]=a.toLowerCase(),t["Webkit"+e]="webkit"+a,t["Moz"+e]="moz"+a,t}var gl={animationend:Rt("Animation","AnimationEnd"),animationiteration:Rt("Animation","AnimationIteration"),animationstart:Rt("Animation","AnimationStart"),transitionrun:Rt("Transition","TransitionRun"),transitionstart:Rt("Transition","TransitionStart"),transitioncancel:Rt("Transition","TransitionCancel"),transitionend:Rt("Transition","TransitionEnd")},Bn={},wc={};Za&&(wc=document.createElement("div").style,"AnimationEvent"in window||(delete gl.animationend.animation,delete gl.animationiteration.animation,delete gl.animationstart.animation),"TransitionEvent"in window||delete gl.transitionend.transition);function Zt(e){if(Bn[e])return Bn[e];if(!gl[e])return e;var a=gl[e],t;for(t in a)if(a.hasOwnProperty(t)&&t in wc)return Bn[e]=a[t];return e}var Bc=Zt("animationend"),kc=Zt("animationiteration"),Rc=Zt("animationstart"),JL=Zt("transitionrun"),WL=Zt("transitionstart"),$L=Zt("transitioncancel"),zc=Zt("transitionend"),Oc=new Map,hd="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");hd.push("scrollEnd");function Ca(e,a){Oc.set(e,a),Yt(a,[e])}var lf=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var a=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(a))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},fa=[],xl=0,fs=0;function Rf(){for(var e=xl,a=fs=xl=0;a<e;){var t=fa[a];fa[a++]=null;var l=fa[a];fa[a++]=null;var u=fa[a];fa[a++]=null;var o=fa[a];if(fa[a++]=null,l!==null&&u!==null){var f=l.pending;f===null?u.next=u:(u.next=f.next,f.next=u),l.pending=u}o!==0&&Uc(t,u,o)}}function zf(e,a,t,l){fa[xl++]=e,fa[xl++]=a,fa[xl++]=t,fa[xl++]=l,fs|=l,e.lanes|=l,e=e.alternate,e!==null&&(e.lanes|=l)}function ns(e,a,t,l){return zf(e,a,t,l),uf(e)}function Kt(e,a){return zf(e,null,null,a),uf(e)}function Uc(e,a,t){e.lanes|=t;var l=e.alternate;l!==null&&(l.lanes|=t);for(var u=!1,o=e.return;o!==null;)o.childLanes|=t,l=o.alternate,l!==null&&(l.childLanes|=t),o.tag===22&&(e=o.stateNode,e===null||e._visibility&1||(u=!0)),e=o,o=o.return;return e.tag===3?(o=e.stateNode,u&&a!==null&&(u=31-ea(t),e=o.hiddenUpdates,l=e[u],l===null?e[u]=[a]:l.push(a),a.lane=t|536870912),o):null}function uf(e){if(50<Mu)throw Mu=0,qd=null,Error(I(185));for(var a=e.return;a!==null;)e=a,a=e.return;return e.tag===3?e.stateNode:null}var Sl={};function eg(e,a,t,l){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=a,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=l,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ke(e,a,t,l){return new eg(e,a,t,l)}function ds(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Qa(e,a){var t=e.alternate;return t===null?(t=Ke(e.tag,a,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=a,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&65011712,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,a=e.dependencies,t.dependencies=a===null?null:{lanes:a.lanes,firstContext:a.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t.refCleanup=e.refCleanup,t}function qc(e,a){e.flags&=65011714;var t=e.alternate;return t===null?(e.childLanes=0,e.lanes=a,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=t.childLanes,e.lanes=t.lanes,e.child=t.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=t.memoizedProps,e.memoizedState=t.memoizedState,e.updateQueue=t.updateQueue,e.type=t.type,a=t.dependencies,e.dependencies=a===null?null:{lanes:a.lanes,firstContext:a.firstContext}),e}function Go(e,a,t,l,u,o){var f=0;if(l=e,typeof e=="function")ds(e)&&(f=1);else if(typeof e=="string")f=lx(e,t,wa.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(e){case td:return e=Ke(31,t,a,u),e.elementType=td,e.lanes=o,e;case rl:return Ht(t.children,u,o,a);case ac:f=8,u|=24;break;case $n:return e=Ke(12,t,a,u|2),e.elementType=$n,e.lanes=o,e;case ed:return e=Ke(13,t,a,u),e.elementType=ed,e.lanes=o,e;case ad:return e=Ke(19,t,a,u),e.elementType=ad,e.lanes=o,e;default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Pa:f=10;break e;case tc:f=9;break e;case jd:f=11;break e;case Zd:f=14;break e;case ot:f=16,l=null;break e}f=29,t=Error(I(130,e===null?"null":typeof e,"")),l=null}return a=Ke(f,t,a,u),a.elementType=e,a.type=l,a.lanes=o,a}function Ht(e,a,t,l){return e=Ke(7,e,l,a),e.lanes=t,e}function kn(e,a,t){return e=Ke(6,e,null,a),e.lanes=t,e}function Ec(e){var a=Ke(18,null,null,0);return a.stateNode=e,a}function Rn(e,a,t){return a=Ke(4,e.children!==null?e.children:[],e.key,a),a.lanes=t,a.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},a}var Yi=new WeakMap;function ra(e,a){if(typeof e=="object"&&e!==null){var t=Yi.get(e);return t!==void 0?t:(a={value:e,source:a,stack:Di(a)},Yi.set(e,a),a)}return{value:e,source:a,stack:Di(a)}}var Cl=[],yl=0,of=null,Ru=0,da=[],sa=0,At=null,Ma=1,Ta="";function Ga(e,a){Cl[yl++]=Ru,Cl[yl++]=of,of=e,Ru=a}function Hc(e,a,t){da[sa++]=Ma,da[sa++]=Ta,da[sa++]=At,At=e;var l=Ma;e=Ta;var u=32-ea(l)-1;l&=~(1<<u),t+=1;var o=32-ea(a)+u;if(30<o){var f=u-u%5;o=(l&(1<<f)-1).toString(32),l>>=f,u-=f,Ma=1<<32-ea(a)+u|t<<u|l,Ta=o+e}else Ma=1<<o|t<<u|l,Ta=e}function ss(e){e.return!==null&&(Ga(e,1),Hc(e,1,0))}function is(e){for(;e===of;)of=Cl[--yl],Cl[yl]=null,Ru=Cl[--yl],Cl[yl]=null;for(;e===At;)At=da[--sa],da[sa]=null,Ta=da[--sa],da[sa]=null,Ma=da[--sa],da[sa]=null}function Fc(e,a){da[sa++]=Ma,da[sa++]=Ta,da[sa++]=At,Ma=a.id,Ta=a.overflow,At=e}var ke=null,ne=null,Q=!1,gt=null,ca=!1,Ld=Error(I(519));function Mt(e){var a=Error(I(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw zu(ra(a,e)),Ld}function ji(e){var a=e.stateNode,t=e.type,l=e.memoizedProps;switch(a[Be]=e,a[Qe]=l,t){case"dialog":P("cancel",a),P("close",a);break;case"iframe":case"object":case"embed":P("load",a);break;case"video":case"audio":for(t=0;t<Eu.length;t++)P(Eu[t],a);break;case"source":P("error",a);break;case"img":case"image":case"link":P("error",a),P("load",a);break;case"details":P("toggle",a);break;case"input":P("invalid",a),hc(a,l.value,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name,!0);break;case"select":P("invalid",a);break;case"textarea":P("invalid",a),gc(a,l.value,l.defaultValue,l.children)}t=l.children,typeof t!="string"&&typeof t!="number"&&typeof t!="bigint"||a.textContent===""+t||l.suppressHydrationWarning===!0||yp(a.textContent,t)?(l.popover!=null&&(P("beforetoggle",a),P("toggle",a)),l.onScroll!=null&&P("scroll",a),l.onScrollEnd!=null&&P("scrollend",a),l.onClick!=null&&(a.onclick=Va),a=!0):a=!1,a||Mt(e,!0)}function Zi(e){for(ke=e.return;ke;)switch(ke.tag){case 5:case 31:case 13:ca=!1;return;case 27:case 3:ca=!0;return;default:ke=ke.return}}function nl(e){if(e!==ke)return!1;if(!Q)return Zi(e),Q=!0,!1;var a=e.tag,t;if((t=a!==3&&a!==27)&&((t=a===5)&&(t=e.type,t=!(t!=="form"&&t!=="button")||Gd(e.type,e.memoizedProps)),t=!t),t&&ne&&Mt(e),Zi(e),a===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(I(317));ne=Er(e)}else if(a===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(I(317));ne=Er(e)}else a===27?(a=ne,Bt(e.type)?(e=Xd,Xd=null,ne=e):ne=a):ne=ke?pa(e.stateNode.nextSibling):null;return!0}function _t(){ne=ke=null,Q=!1}function zn(){var e=gt;return e!==null&&(Ve===null?Ve=e:Ve.push.apply(Ve,e),gt=null),e}function zu(e){gt===null?gt=[e]:gt.push(e)}var gd=Ba(null),Jt=null,Xa=null;function nt(e,a,t){le(gd,a._currentValue),a._currentValue=t}function Ya(e){e._currentValue=gd.current,Ae(gd)}function xd(e,a,t){for(;e!==null;){var l=e.alternate;if((e.childLanes&a)!==a?(e.childLanes|=a,l!==null&&(l.childLanes|=a)):l!==null&&(l.childLanes&a)!==a&&(l.childLanes|=a),e===t)break;e=e.return}}function Sd(e,a,t,l){var u=e.child;for(u!==null&&(u.return=e);u!==null;){var o=u.dependencies;if(o!==null){var f=u.child;o=o.firstContext;e:for(;o!==null;){var n=o;o=u;for(var d=0;d<a.length;d++)if(n.context===a[d]){o.lanes|=t,n=o.alternate,n!==null&&(n.lanes|=t),xd(o.return,t,e),l||(f=null);break e}o=n.next}}else if(u.tag===18){if(f=u.return,f===null)throw Error(I(341));f.lanes|=t,o=f.alternate,o!==null&&(o.lanes|=t),xd(f,t,e),f=null}else f=u.child;if(f!==null)f.return=u;else for(f=u;f!==null;){if(f===e){f=null;break}if(u=f.sibling,u!==null){u.return=f.return,f=u;break}f=f.return}u=f}}function Pl(e,a,t,l){e=null;for(var u=a,o=!1;u!==null;){if(!o){if((u.flags&524288)!==0)o=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var f=u.alternate;if(f===null)throw Error(I(387));if(f=f.memoizedProps,f!==null){var n=u.type;ta(u.pendingProps.value,f.value)||(e!==null?e.push(n):e=[n])}}else if(u===Wo.current){if(f=u.alternate,f===null)throw Error(I(387));f.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(e!==null?e.push(Fu):e=[Fu])}u=u.return}e!==null&&Sd(a,e,t,l),a.flags|=262144}function ff(e){for(e=e.firstContext;e!==null;){if(!ta(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Pt(e){Jt=e,Xa=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function Re(e){return Nc(Jt,e)}function To(e,a){return Jt===null&&Pt(e),Nc(e,a)}function Nc(e,a){var t=a._currentValue;if(a={context:a,memoizedValue:t,next:null},Xa===null){if(e===null)throw Error(I(308));Xa=a,e.dependencies={lanes:0,firstContext:a},e.flags|=524288}else Xa=Xa.next=a;return t}var ag=typeof AbortController<"u"?AbortController:function(){var e=[],a=this.signal={aborted:!1,addEventListener:function(t,l){e.push(l)}};this.abort=function(){a.aborted=!0,e.forEach(function(t){return t()})}},tg=Ie.unstable_scheduleCallback,lg=Ie.unstable_NormalPriority,xe={$$typeof:Pa,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function rs(){return{controller:new ag,data:new Map,refCount:0}}function ju(e){e.refCount--,e.refCount===0&&tg(lg,function(){e.controller.abort()})}var xu=null,Cd=0,zl=0,Ml=null;function ug(e,a){if(xu===null){var t=xu=[];Cd=0,zl=qs(),Ml={status:"pending",value:void 0,then:function(l){t.push(l)}}}return Cd++,a.then(Ki,Ki),a}function Ki(){if(--Cd===0&&xu!==null){Ml!==null&&(Ml.status="fulfilled");var e=xu;xu=null,zl=0,Ml=null;for(var a=0;a<e.length;a++)(0,e[a])()}}function og(e,a){var t=[],l={status:"pending",value:null,reason:null,then:function(u){t.push(u)}};return e.then(function(){l.status="fulfilled",l.value=a;for(var u=0;u<t.length;u++)(0,t[u])(a)},function(u){for(l.status="rejected",l.reason=u,u=0;u<t.length;u++)(0,t[u])(void 0)}),l}var Ji=q.S;q.S=function(e,a){ep=We(),typeof a=="object"&&a!==null&&typeof a.then=="function"&&ug(e,a),Ji!==null&&Ji(e,a)};var Ft=Ba(null);function cs(){var e=Ft.current;return e!==null?e:te.pooledCache}function _o(e,a){a===null?le(Ft,Ft.current):le(Ft,a.pool)}function Gc(){var e=cs();return e===null?null:{parent:xe._currentValue,pool:e}}var Vl=Error(I(460)),ms=Error(I(474)),Of=Error(I(542)),nf={then:function(){}};function Wi(e){return e=e.status,e==="fulfilled"||e==="rejected"}function _c(e,a,t){switch(t=e[t],t===void 0?e.push(a):t!==a&&(a.then(Va,Va),a=t),a.status){case"fulfilled":return a.value;case"rejected":throw e=a.reason,er(e),e;default:if(typeof a.status=="string")a.then(Va,Va);else{if(e=te,e!==null&&100<e.shellSuspendCounter)throw Error(I(482));e=a,e.status="pending",e.then(function(l){if(a.status==="pending"){var u=a;u.status="fulfilled",u.value=l}},function(l){if(a.status==="pending"){var u=a;u.status="rejected",u.reason=l}})}switch(a.status){case"fulfilled":return a.value;case"rejected":throw e=a.reason,er(e),e}throw Nt=a,Vl}}function Ut(e){try{var a=e._init;return a(e._payload)}catch(t){throw t!==null&&typeof t=="object"&&typeof t.then=="function"?(Nt=t,Vl):t}}var Nt=null;function $i(){if(Nt===null)throw Error(I(459));var e=Nt;return Nt=null,e}function er(e){if(e===Vl||e===Of)throw Error(I(483))}var Tl=null,Ou=0;function Do(e){var a=Ou;return Ou+=1,Tl===null&&(Tl=[]),_c(Tl,e,a)}function ou(e,a){a=a.props.ref,e.ref=a!==void 0?a:null}function wo(e,a){throw a.$$typeof===Xh?Error(I(525)):(e=Object.prototype.toString.call(a),Error(I(31,e==="[object Object]"?"object with keys {"+Object.keys(a).join(", ")+"}":e)))}function Pc(e){function a(p,i){if(e){var c=p.deletions;c===null?(p.deletions=[i],p.flags|=16):c.push(i)}}function t(p,i){if(!e)return null;for(;i!==null;)a(p,i),i=i.sibling;return null}function l(p){for(var i=new Map;p!==null;)p.key!==null?i.set(p.key,p):i.set(p.index,p),p=p.sibling;return i}function u(p,i){return p=Qa(p,i),p.index=0,p.sibling=null,p}function o(p,i,c){return p.index=c,e?(c=p.alternate,c!==null?(c=c.index,c<i?(p.flags|=67108866,i):c):(p.flags|=67108866,i)):(p.flags|=1048576,i)}function f(p){return e&&p.alternate===null&&(p.flags|=67108866),p}function n(p,i,c,g){return i===null||i.tag!==6?(i=kn(c,p.mode,g),i.return=p,i):(i=u(i,c),i.return=p,i)}function d(p,i,c,g){var S=c.type;return S===rl?s(p,i,c.props.children,g,c.key):i!==null&&(i.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===ot&&Ut(S)===i.type)?(i=u(i,c.props),ou(i,c),i.return=p,i):(i=Go(c.type,c.key,c.props,null,p.mode,g),ou(i,c),i.return=p,i)}function r(p,i,c,g){return i===null||i.tag!==4||i.stateNode.containerInfo!==c.containerInfo||i.stateNode.implementation!==c.implementation?(i=Rn(c,p.mode,g),i.return=p,i):(i=u(i,c.children||[]),i.return=p,i)}function s(p,i,c,g,S){return i===null||i.tag!==7?(i=Ht(c,p.mode,g,S),i.return=p,i):(i=u(i,c),i.return=p,i)}function x(p,i,c){if(typeof i=="string"&&i!==""||typeof i=="number"||typeof i=="bigint")return i=kn(""+i,p.mode,c),i.return=p,i;if(typeof i=="object"&&i!==null){switch(i.$$typeof){case So:return c=Go(i.type,i.key,i.props,null,p.mode,c),ou(c,i),c.return=p,c;case iu:return i=Rn(i,p.mode,c),i.return=p,i;case ot:return i=Ut(i),x(p,i,c)}if(ru(i)||lu(i))return i=Ht(i,p.mode,c,null),i.return=p,i;if(typeof i.then=="function")return x(p,Do(i),c);if(i.$$typeof===Pa)return x(p,To(p,i),c);wo(p,i)}return null}function h(p,i,c,g){var S=i!==null?i.key:null;if(typeof c=="string"&&c!==""||typeof c=="number"||typeof c=="bigint")return S!==null?null:n(p,i,""+c,g);if(typeof c=="object"&&c!==null){switch(c.$$typeof){case So:return c.key===S?d(p,i,c,g):null;case iu:return c.key===S?r(p,i,c,g):null;case ot:return c=Ut(c),h(p,i,c,g)}if(ru(c)||lu(c))return S!==null?null:s(p,i,c,g,null);if(typeof c.then=="function")return h(p,i,Do(c),g);if(c.$$typeof===Pa)return h(p,i,To(p,c),g);wo(p,c)}return null}function m(p,i,c,g,S){if(typeof g=="string"&&g!==""||typeof g=="number"||typeof g=="bigint")return p=p.get(c)||null,n(i,p,""+g,S);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case So:return p=p.get(g.key===null?c:g.key)||null,d(i,p,g,S);case iu:return p=p.get(g.key===null?c:g.key)||null,r(i,p,g,S);case ot:return g=Ut(g),m(p,i,c,g,S)}if(ru(g)||lu(g))return p=p.get(c)||null,s(i,p,g,S,null);if(typeof g.then=="function")return m(p,i,c,Do(g),S);if(g.$$typeof===Pa)return m(p,i,c,To(i,g),S);wo(i,g)}return null}function L(p,i,c,g){for(var S=null,M=null,y=i,D=i=0,O=null;y!==null&&D<c.length;D++){y.index>D?(O=y,y=null):O=y.sibling;var z=h(p,y,c[D],g);if(z===null){y===null&&(y=O);break}e&&y&&z.alternate===null&&a(p,y),i=o(z,i,D),M===null?S=z:M.sibling=z,M=z,y=O}if(D===c.length)return t(p,y),Q&&Ga(p,D),S;if(y===null){for(;D<c.length;D++)y=x(p,c[D],g),y!==null&&(i=o(y,i,D),M===null?S=y:M.sibling=y,M=y);return Q&&Ga(p,D),S}for(y=l(y);D<c.length;D++)O=m(y,p,D,c[D],g),O!==null&&(e&&O.alternate!==null&&y.delete(O.key===null?D:O.key),i=o(O,i,D),M===null?S=O:M.sibling=O,M=O);return e&&y.forEach(function(E){return a(p,E)}),Q&&Ga(p,D),S}function w(p,i,c,g){if(c==null)throw Error(I(151));for(var S=null,M=null,y=i,D=i=0,O=null,z=c.next();y!==null&&!z.done;D++,z=c.next()){y.index>D?(O=y,y=null):O=y.sibling;var E=h(p,y,z.value,g);if(E===null){y===null&&(y=O);break}e&&y&&E.alternate===null&&a(p,y),i=o(E,i,D),M===null?S=E:M.sibling=E,M=E,y=O}if(z.done)return t(p,y),Q&&Ga(p,D),S;if(y===null){for(;!z.done;D++,z=c.next())z=x(p,z.value,g),z!==null&&(i=o(z,i,D),M===null?S=z:M.sibling=z,M=z);return Q&&Ga(p,D),S}for(y=l(y);!z.done;D++,z=c.next())z=m(y,p,D,z.value,g),z!==null&&(e&&z.alternate!==null&&y.delete(z.key===null?D:z.key),i=o(z,i,D),M===null?S=z:M.sibling=z,M=z);return e&&y.forEach(function(Z){return a(p,Z)}),Q&&Ga(p,D),S}function B(p,i,c,g){if(typeof c=="object"&&c!==null&&c.type===rl&&c.key===null&&(c=c.props.children),typeof c=="object"&&c!==null){switch(c.$$typeof){case So:e:{for(var S=c.key;i!==null;){if(i.key===S){if(S=c.type,S===rl){if(i.tag===7){t(p,i.sibling),g=u(i,c.props.children),g.return=p,p=g;break e}}else if(i.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===ot&&Ut(S)===i.type){t(p,i.sibling),g=u(i,c.props),ou(g,c),g.return=p,p=g;break e}t(p,i);break}else a(p,i);i=i.sibling}c.type===rl?(g=Ht(c.props.children,p.mode,g,c.key),g.return=p,p=g):(g=Go(c.type,c.key,c.props,null,p.mode,g),ou(g,c),g.return=p,p=g)}return f(p);case iu:e:{for(S=c.key;i!==null;){if(i.key===S)if(i.tag===4&&i.stateNode.containerInfo===c.containerInfo&&i.stateNode.implementation===c.implementation){t(p,i.sibling),g=u(i,c.children||[]),g.return=p,p=g;break e}else{t(p,i);break}else a(p,i);i=i.sibling}g=Rn(c,p.mode,g),g.return=p,p=g}return f(p);case ot:return c=Ut(c),B(p,i,c,g)}if(ru(c))return L(p,i,c,g);if(lu(c)){if(S=lu(c),typeof S!="function")throw Error(I(150));return c=S.call(c),w(p,i,c,g)}if(typeof c.then=="function")return B(p,i,Do(c),g);if(c.$$typeof===Pa)return B(p,i,To(p,c),g);wo(p,c)}return typeof c=="string"&&c!==""||typeof c=="number"||typeof c=="bigint"?(c=""+c,i!==null&&i.tag===6?(t(p,i.sibling),g=u(i,c),g.return=p,p=g):(t(p,i),g=kn(c,p.mode,g),g.return=p,p=g),f(p)):t(p,i)}return function(p,i,c,g){try{Ou=0;var S=B(p,i,c,g);return Tl=null,S}catch(y){if(y===Vl||y===Of)throw y;var M=Ke(29,y,null,p.mode);return M.lanes=g,M.return=p,M}finally{}}}var Vt=Pc(!0),Vc=Pc(!1),ft=!1;function ps(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function yd(e,a){e=e.updateQueue,a.updateQueue===e&&(a.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function xt(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function St(e,a,t){var l=e.updateQueue;if(l===null)return null;if(l=l.shared,(Y&2)!==0){var u=l.pending;return u===null?a.next=a:(a.next=u.next,u.next=a),l.pending=a,a=uf(e),Uc(e,null,t),a}return zf(e,l,a,t),uf(e)}function Su(e,a,t){if(a=a.updateQueue,a!==null&&(a=a.shared,(t&4194048)!==0)){var l=a.lanes;l&=e.pendingLanes,t|=l,a.lanes=t,dc(e,t)}}function On(e,a){var t=e.updateQueue,l=e.alternate;if(l!==null&&(l=l.updateQueue,t===l)){var u=null,o=null;if(t=t.firstBaseUpdate,t!==null){do{var f={lane:t.lane,tag:t.tag,payload:t.payload,callback:null,next:null};o===null?u=o=f:o=o.next=f,t=t.next}while(t!==null);o===null?u=o=a:o=o.next=a}else u=o=a;t={baseState:l.baseState,firstBaseUpdate:u,lastBaseUpdate:o,shared:l.shared,callbacks:l.callbacks},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=a:e.next=a,t.lastBaseUpdate=a}var Id=!1;function Cu(){if(Id){var e=Ml;if(e!==null)throw e}}function yu(e,a,t,l){Id=!1;var u=e.updateQueue;ft=!1;var o=u.firstBaseUpdate,f=u.lastBaseUpdate,n=u.shared.pending;if(n!==null){u.shared.pending=null;var d=n,r=d.next;d.next=null,f===null?o=r:f.next=r,f=d;var s=e.alternate;s!==null&&(s=s.updateQueue,n=s.lastBaseUpdate,n!==f&&(n===null?s.firstBaseUpdate=r:n.next=r,s.lastBaseUpdate=d))}if(o!==null){var x=u.baseState;f=0,s=r=d=null,n=o;do{var h=n.lane&-536870913,m=h!==n.lane;if(m?(X&h)===h:(l&h)===h){h!==0&&h===zl&&(Id=!0),s!==null&&(s=s.next={lane:0,tag:n.tag,payload:n.payload,callback:null,next:null});e:{var L=e,w=n;h=a;var B=t;switch(w.tag){case 1:if(L=w.payload,typeof L=="function"){x=L.call(B,x,h);break e}x=L;break e;case 3:L.flags=L.flags&-65537|128;case 0:if(L=w.payload,h=typeof L=="function"?L.call(B,x,h):L,h==null)break e;x=de({},x,h);break e;case 2:ft=!0}}h=n.callback,h!==null&&(e.flags|=64,m&&(e.flags|=8192),m=u.callbacks,m===null?u.callbacks=[h]:m.push(h))}else m={lane:h,tag:n.tag,payload:n.payload,callback:n.callback,next:null},s===null?(r=s=m,d=x):s=s.next=m,f|=h;if(n=n.next,n===null){if(n=u.shared.pending,n===null)break;m=n,n=m.next,m.next=null,u.lastBaseUpdate=m,u.shared.pending=null}}while(!0);s===null&&(d=x),u.baseState=d,u.firstBaseUpdate=r,u.lastBaseUpdate=s,o===null&&(u.shared.lanes=0),Dt|=f,e.lanes=f,e.memoizedState=x}}function Xc(e,a){if(typeof e!="function")throw Error(I(191,e));e.call(a)}function Qc(e,a){var t=e.callbacks;if(t!==null)for(e.callbacks=null,e=0;e<t.length;e++)Xc(t[e],a)}var Ol=Ba(null),df=Ba(0);function ar(e,a){e=$a,le(df,e),le(Ol,a),$a=e|a.baseLanes}function vd(){le(df,$a),le(Ol,Ol.current)}function hs(){$a=df.current,Ae(Ol),Ae(df)}var la=Ba(null),ma=null;function dt(e){var a=e.alternate;le(pe,pe.current&1),le(la,e),ma===null&&(a===null||Ol.current!==null||a.memoizedState!==null)&&(ma=e)}function bd(e){le(pe,pe.current),le(la,e),ma===null&&(ma=e)}function Yc(e){e.tag===22?(le(pe,pe.current),le(la,e),ma===null&&(ma=e)):st(e)}function st(){le(pe,pe.current),le(la,la.current)}function Ze(e){Ae(la),ma===e&&(ma=null),Ae(pe)}var pe=Ba(0);function sf(e){for(var a=e;a!==null;){if(a.tag===13){var t=a.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||Pd(t)||Vd(t)))return a}else if(a.tag===19&&(a.memoizedProps.revealOrder==="forwards"||a.memoizedProps.revealOrder==="backwards"||a.memoizedProps.revealOrder==="unstable_legacy-backwards"||a.memoizedProps.revealOrder==="together")){if((a.flags&128)!==0)return a}else if(a.child!==null){a.child.return=a,a=a.child;continue}if(a===e)break;for(;a.sibling===null;){if(a.return===null||a.return===e)return null;a=a.return}a.sibling.return=a.return,a=a.sibling}return null}var Ka=0,_=null,ee=null,Le=null,rf=!1,Dl=!1,Xt=!1,cf=0,Uu=0,wl=null,fg=0;function ce(){throw Error(I(321))}function Ls(e,a){if(a===null)return!1;for(var t=0;t<a.length&&t<e.length;t++)if(!ta(e[t],a[t]))return!1;return!0}function gs(e,a,t,l,u,o){return Ka=o,_=a,a.memoizedState=null,a.updateQueue=null,a.lanes=0,q.H=e===null||e.memoizedState===null?bm:Ds,Xt=!1,o=t(l,u),Xt=!1,Dl&&(o=Zc(a,t,l,u)),jc(e),o}function jc(e){q.H=qu;var a=ee!==null&&ee.next!==null;if(Ka=0,Le=ee=_=null,rf=!1,Uu=0,wl=null,a)throw Error(I(300));e===null||Se||(e=e.dependencies,e!==null&&ff(e)&&(Se=!0))}function Zc(e,a,t,l){_=e;var u=0;do{if(Dl&&(wl=null),Uu=0,Dl=!1,25<=u)throw Error(I(301));if(u+=1,Le=ee=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}q.H=Am,o=a(t,l)}while(Dl);return o}function ng(){var e=q.H,a=e.useState()[0];return a=typeof a.then=="function"?Zu(a):a,e=e.useState()[0],(ee!==null?ee.memoizedState:null)!==e&&(_.flags|=1024),a}function xs(){var e=cf!==0;return cf=0,e}function Ss(e,a,t){a.updateQueue=e.updateQueue,a.flags&=-2053,e.lanes&=~t}function Cs(e){if(rf){for(e=e.memoizedState;e!==null;){var a=e.queue;a!==null&&(a.pending=null),e=e.next}rf=!1}Ka=0,Le=ee=_=null,Dl=!1,Uu=cf=0,wl=null}function Ne(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Le===null?_.memoizedState=Le=e:Le=Le.next=e,Le}function he(){if(ee===null){var e=_.alternate;e=e!==null?e.memoizedState:null}else e=ee.next;var a=Le===null?_.memoizedState:Le.next;if(a!==null)Le=a,ee=e;else{if(e===null)throw _.alternate===null?Error(I(467)):Error(I(310));ee=e,e={memoizedState:ee.memoizedState,baseState:ee.baseState,baseQueue:ee.baseQueue,queue:ee.queue,next:null},Le===null?_.memoizedState=Le=e:Le=Le.next=e}return Le}function Uf(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Zu(e){var a=Uu;return Uu+=1,wl===null&&(wl=[]),e=_c(wl,e,a),a=_,(Le===null?a.memoizedState:Le.next)===null&&(a=a.alternate,q.H=a===null||a.memoizedState===null?bm:Ds),e}function qf(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return Zu(e);if(e.$$typeof===Pa)return Re(e)}throw Error(I(438,String(e)))}function ys(e){var a=null,t=_.updateQueue;if(t!==null&&(a=t.memoCache),a==null){var l=_.alternate;l!==null&&(l=l.updateQueue,l!==null&&(l=l.memoCache,l!=null&&(a={data:l.data.map(function(u){return u.slice()}),index:0})))}if(a==null&&(a={data:[],index:0}),t===null&&(t=Uf(),_.updateQueue=t),t.memoCache=a,t=a.data[a.index],t===void 0)for(t=a.data[a.index]=Array(e),l=0;l<e;l++)t[l]=Qh;return a.index++,t}function Ja(e,a){return typeof a=="function"?a(e):a}function Po(e){var a=he();return Is(a,ee,e)}function Is(e,a,t){var l=e.queue;if(l===null)throw Error(I(311));l.lastRenderedReducer=t;var u=e.baseQueue,o=l.pending;if(o!==null){if(u!==null){var f=u.next;u.next=o.next,o.next=f}a.baseQueue=u=o,l.pending=null}if(o=e.baseState,u===null)e.memoizedState=o;else{a=u.next;var n=f=null,d=null,r=a,s=!1;do{var x=r.lane&-536870913;if(x!==r.lane?(X&x)===x:(Ka&x)===x){var h=r.revertLane;if(h===0)d!==null&&(d=d.next={lane:0,revertLane:0,gesture:null,action:r.action,hasEagerState:r.hasEagerState,eagerState:r.eagerState,next:null}),x===zl&&(s=!0);else if((Ka&h)===h){r=r.next,h===zl&&(s=!0);continue}else x={lane:0,revertLane:r.revertLane,gesture:null,action:r.action,hasEagerState:r.hasEagerState,eagerState:r.eagerState,next:null},d===null?(n=d=x,f=o):d=d.next=x,_.lanes|=h,Dt|=h;x=r.action,Xt&&t(o,x),o=r.hasEagerState?r.eagerState:t(o,x)}else h={lane:x,revertLane:r.revertLane,gesture:r.gesture,action:r.action,hasEagerState:r.hasEagerState,eagerState:r.eagerState,next:null},d===null?(n=d=h,f=o):d=d.next=h,_.lanes|=x,Dt|=x;r=r.next}while(r!==null&&r!==a);if(d===null?f=o:d.next=n,!ta(o,e.memoizedState)&&(Se=!0,s&&(t=Ml,t!==null)))throw t;e.memoizedState=o,e.baseState=f,e.baseQueue=d,l.lastRenderedState=o}return u===null&&(l.lanes=0),[e.memoizedState,l.dispatch]}function Un(e){var a=he(),t=a.queue;if(t===null)throw Error(I(311));t.lastRenderedReducer=e;var l=t.dispatch,u=t.pending,o=a.memoizedState;if(u!==null){t.pending=null;var f=u=u.next;do o=e(o,f.action),f=f.next;while(f!==u);ta(o,a.memoizedState)||(Se=!0),a.memoizedState=o,a.baseQueue===null&&(a.baseState=o),t.lastRenderedState=o}return[o,l]}function Kc(e,a,t){var l=_,u=he(),o=Q;if(o){if(t===void 0)throw Error(I(407));t=t()}else t=a();var f=!ta((ee||u).memoizedState,t);if(f&&(u.memoizedState=t,Se=!0),u=u.queue,vs($c.bind(null,l,u,e),[e]),u.getSnapshot!==a||f||Le!==null&&Le.memoizedState.tag&1){if(l.flags|=2048,Ul(9,{destroy:void 0},Wc.bind(null,l,u,t,a),null),te===null)throw Error(I(349));o||(Ka&127)!==0||Jc(l,a,t)}return t}function Jc(e,a,t){e.flags|=16384,e={getSnapshot:a,value:t},a=_.updateQueue,a===null?(a=Uf(),_.updateQueue=a,a.stores=[e]):(t=a.stores,t===null?a.stores=[e]:t.push(e))}function Wc(e,a,t,l){a.value=t,a.getSnapshot=l,em(a)&&am(e)}function $c(e,a,t){return t(function(){em(a)&&am(e)})}function em(e){var a=e.getSnapshot;e=e.value;try{var t=a();return!ta(e,t)}catch{return!0}}function am(e){var a=Kt(e,2);a!==null&&Xe(a,e,2)}function Ad(e){var a=Ne();if(typeof e=="function"){var t=e;if(e=t(),Xt){rt(!0);try{t()}finally{rt(!1)}}}return a.memoizedState=a.baseState=e,a.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:e},a}function tm(e,a,t,l){return e.baseState=t,Is(e,ee,typeof l=="function"?l:Ja)}function dg(e,a,t,l,u){if(Hf(e))throw Error(I(485));if(e=a.action,e!==null){var o={payload:u,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(f){o.listeners.push(f)}};q.T!==null?t(!0):o.isTransition=!1,l(o),t=a.pending,t===null?(o.next=a.pending=o,lm(a,o)):(o.next=t.next,a.pending=t.next=o)}}function lm(e,a){var t=a.action,l=a.payload,u=e.state;if(a.isTransition){var o=q.T,f={};q.T=f;try{var n=t(u,l),d=q.S;d!==null&&d(f,n),tr(e,a,n)}catch(r){Md(e,a,r)}finally{o!==null&&f.types!==null&&(o.types=f.types),q.T=o}}else try{o=t(u,l),tr(e,a,o)}catch(r){Md(e,a,r)}}function tr(e,a,t){t!==null&&typeof t=="object"&&typeof t.then=="function"?t.then(function(l){lr(e,a,l)},function(l){return Md(e,a,l)}):lr(e,a,t)}function lr(e,a,t){a.status="fulfilled",a.value=t,um(a),e.state=t,a=e.pending,a!==null&&(t=a.next,t===a?e.pending=null:(t=t.next,a.next=t,lm(e,t)))}function Md(e,a,t){var l=e.pending;if(e.pending=null,l!==null){l=l.next;do a.status="rejected",a.reason=t,um(a),a=a.next;while(a!==l)}e.action=null}function um(e){e=e.listeners;for(var a=0;a<e.length;a++)(0,e[a])()}function om(e,a){return a}function ur(e,a){if(Q){var t=te.formState;if(t!==null){e:{var l=_;if(Q){if(ne){a:{for(var u=ne,o=ca;u.nodeType!==8;){if(!o){u=null;break a}if(u=pa(u.nextSibling),u===null){u=null;break a}}o=u.data,u=o==="F!"||o==="F"?u:null}if(u){ne=pa(u.nextSibling),l=u.data==="F!";break e}}Mt(l)}l=!1}l&&(a=t[0])}}return t=Ne(),t.memoizedState=t.baseState=a,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:om,lastRenderedState:a},t.queue=l,t=ym.bind(null,_,l),l.dispatch=t,l=Ad(!1),o=Ts.bind(null,_,!1,l.queue),l=Ne(),u={state:a,dispatch:null,action:e,pending:null},l.queue=u,t=dg.bind(null,_,u,o,t),u.dispatch=t,l.memoizedState=e,[a,t,!1]}function or(e){var a=he();return fm(a,ee,e)}function fm(e,a,t){if(a=Is(e,a,om)[0],e=Po(Ja)[0],typeof a=="object"&&a!==null&&typeof a.then=="function")try{var l=Zu(a)}catch(f){throw f===Vl?Of:f}else l=a;a=he();var u=a.queue,o=u.dispatch;return t!==a.memoizedState&&(_.flags|=2048,Ul(9,{destroy:void 0},sg.bind(null,u,t),null)),[l,o,e]}function sg(e,a){e.action=a}function fr(e){var a=he(),t=ee;if(t!==null)return fm(a,t,e);he(),a=a.memoizedState,t=he();var l=t.queue.dispatch;return t.memoizedState=e,[a,l,!1]}function Ul(e,a,t,l){return e={tag:e,create:t,deps:l,inst:a,next:null},a=_.updateQueue,a===null&&(a=Uf(),_.updateQueue=a),t=a.lastEffect,t===null?a.lastEffect=e.next=e:(l=t.next,t.next=e,e.next=l,a.lastEffect=e),e}function nm(){return he().memoizedState}function Vo(e,a,t,l){var u=Ne();_.flags|=e,u.memoizedState=Ul(1|a,{destroy:void 0},t,l===void 0?null:l)}function Ef(e,a,t,l){var u=he();l=l===void 0?null:l;var o=u.memoizedState.inst;ee!==null&&l!==null&&Ls(l,ee.memoizedState.deps)?u.memoizedState=Ul(a,o,t,l):(_.flags|=e,u.memoizedState=Ul(1|a,o,t,l))}function nr(e,a){Vo(8390656,8,e,a)}function vs(e,a){Ef(2048,8,e,a)}function ig(e){_.flags|=4;var a=_.updateQueue;if(a===null)a=Uf(),_.updateQueue=a,a.events=[e];else{var t=a.events;t===null?a.events=[e]:t.push(e)}}function dm(e){var a=he().memoizedState;return ig({ref:a,nextImpl:e}),function(){if((Y&2)!==0)throw Error(I(440));return a.impl.apply(void 0,arguments)}}function sm(e,a){return Ef(4,2,e,a)}function im(e,a){return Ef(4,4,e,a)}function rm(e,a){if(typeof a=="function"){e=e();var t=a(e);return function(){typeof t=="function"?t():a(null)}}if(a!=null)return e=e(),a.current=e,function(){a.current=null}}function cm(e,a,t){t=t!=null?t.concat([e]):null,Ef(4,4,rm.bind(null,a,e),t)}function bs(){}function mm(e,a){var t=he();a=a===void 0?null:a;var l=t.memoizedState;return a!==null&&Ls(a,l[1])?l[0]:(t.memoizedState=[e,a],e)}function pm(e,a){var t=he();a=a===void 0?null:a;var l=t.memoizedState;if(a!==null&&Ls(a,l[1]))return l[0];if(l=e(),Xt){rt(!0);try{e()}finally{rt(!1)}}return t.memoizedState=[l,a],l}function As(e,a,t){return t===void 0||(Ka&1073741824)!==0&&(X&261930)===0?e.memoizedState=a:(e.memoizedState=t,e=tp(),_.lanes|=e,Dt|=e,t)}function hm(e,a,t,l){return ta(t,a)?t:Ol.current!==null?(e=As(e,t,l),ta(e,a)||(Se=!0),e):(Ka&42)===0||(Ka&1073741824)!==0&&(X&261930)===0?(Se=!0,e.memoizedState=t):(e=tp(),_.lanes|=e,Dt|=e,a)}function Lm(e,a,t,l,u){var o=j.p;j.p=o!==0&&8>o?o:8;var f=q.T,n={};q.T=n,Ts(e,!1,a,t);try{var d=u(),r=q.S;if(r!==null&&r(n,d),d!==null&&typeof d=="object"&&typeof d.then=="function"){var s=og(d,l);Iu(e,a,s,aa(e))}else Iu(e,a,l,aa(e))}catch(x){Iu(e,a,{then:function(){},status:"rejected",reason:x},aa())}finally{j.p=o,f!==null&&n.types!==null&&(f.types=n.types),q.T=f}}function rg(){}function Td(e,a,t,l){if(e.tag!==5)throw Error(I(476));var u=gm(e).queue;Lm(e,u,a,Et,t===null?rg:function(){return xm(e),t(l)})}function gm(e){var a=e.memoizedState;if(a!==null)return a;a={memoizedState:Et,baseState:Et,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:Et},next:null};var t={};return a.next={memoizedState:t,baseState:t,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Ja,lastRenderedState:t},next:null},e.memoizedState=a,e=e.alternate,e!==null&&(e.memoizedState=a),a}function xm(e){var a=gm(e);a.next===null&&(a=e.alternate.memoizedState),Iu(e,a.next.queue,{},aa())}function Ms(){return Re(Fu)}function Sm(){return he().memoizedState}function Cm(){return he().memoizedState}function cg(e){for(var a=e.return;a!==null;){switch(a.tag){case 24:case 3:var t=aa();e=xt(t);var l=St(a,e,t);l!==null&&(Xe(l,a,t),Su(l,a,t)),a={cache:rs()},e.payload=a;return}a=a.return}}function mg(e,a,t){var l=aa();t={lane:l,revertLane:0,gesture:null,action:t,hasEagerState:!1,eagerState:null,next:null},Hf(e)?Im(a,t):(t=ns(e,a,t,l),t!==null&&(Xe(t,e,l),vm(t,a,l)))}function ym(e,a,t){var l=aa();Iu(e,a,t,l)}function Iu(e,a,t,l){var u={lane:l,revertLane:0,gesture:null,action:t,hasEagerState:!1,eagerState:null,next:null};if(Hf(e))Im(a,u);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=a.lastRenderedReducer,o!==null))try{var f=a.lastRenderedState,n=o(f,t);if(u.hasEagerState=!0,u.eagerState=n,ta(n,f))return zf(e,a,u,0),te===null&&Rf(),!1}catch{}finally{}if(t=ns(e,a,u,l),t!==null)return Xe(t,e,l),vm(t,a,l),!0}return!1}function Ts(e,a,t,l){if(l={lane:2,revertLane:qs(),gesture:null,action:l,hasEagerState:!1,eagerState:null,next:null},Hf(e)){if(a)throw Error(I(479))}else a=ns(e,t,l,2),a!==null&&Xe(a,e,2)}function Hf(e){var a=e.alternate;return e===_||a!==null&&a===_}function Im(e,a){Dl=rf=!0;var t=e.pending;t===null?a.next=a:(a.next=t.next,t.next=a),e.pending=a}function vm(e,a,t){if((t&4194048)!==0){var l=a.lanes;l&=e.pendingLanes,t|=l,a.lanes=t,dc(e,t)}}var qu={readContext:Re,use:qf,useCallback:ce,useContext:ce,useEffect:ce,useImperativeHandle:ce,useLayoutEffect:ce,useInsertionEffect:ce,useMemo:ce,useReducer:ce,useRef:ce,useState:ce,useDebugValue:ce,useDeferredValue:ce,useTransition:ce,useSyncExternalStore:ce,useId:ce,useHostTransitionStatus:ce,useFormState:ce,useActionState:ce,useOptimistic:ce,useMemoCache:ce,useCacheRefresh:ce};qu.useEffectEvent=ce;var bm={readContext:Re,use:qf,useCallback:function(e,a){return Ne().memoizedState=[e,a===void 0?null:a],e},useContext:Re,useEffect:nr,useImperativeHandle:function(e,a,t){t=t!=null?t.concat([e]):null,Vo(4194308,4,rm.bind(null,a,e),t)},useLayoutEffect:function(e,a){return Vo(4194308,4,e,a)},useInsertionEffect:function(e,a){Vo(4,2,e,a)},useMemo:function(e,a){var t=Ne();a=a===void 0?null:a;var l=e();if(Xt){rt(!0);try{e()}finally{rt(!1)}}return t.memoizedState=[l,a],l},useReducer:function(e,a,t){var l=Ne();if(t!==void 0){var u=t(a);if(Xt){rt(!0);try{t(a)}finally{rt(!1)}}}else u=a;return l.memoizedState=l.baseState=u,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:u},l.queue=e,e=e.dispatch=mg.bind(null,_,e),[l.memoizedState,e]},useRef:function(e){var a=Ne();return e={current:e},a.memoizedState=e},useState:function(e){e=Ad(e);var a=e.queue,t=ym.bind(null,_,a);return a.dispatch=t,[e.memoizedState,t]},useDebugValue:bs,useDeferredValue:function(e,a){var t=Ne();return As(t,e,a)},useTransition:function(){var e=Ad(!1);return e=Lm.bind(null,_,e.queue,!0,!1),Ne().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,a,t){var l=_,u=Ne();if(Q){if(t===void 0)throw Error(I(407));t=t()}else{if(t=a(),te===null)throw Error(I(349));(X&127)!==0||Jc(l,a,t)}u.memoizedState=t;var o={value:t,getSnapshot:a};return u.queue=o,nr($c.bind(null,l,o,e),[e]),l.flags|=2048,Ul(9,{destroy:void 0},Wc.bind(null,l,o,t,a),null),t},useId:function(){var e=Ne(),a=te.identifierPrefix;if(Q){var t=Ta,l=Ma;t=(l&~(1<<32-ea(l)-1)).toString(32)+t,a="_"+a+"R_"+t,t=cf++,0<t&&(a+="H"+t.toString(32)),a+="_"}else t=fg++,a="_"+a+"r_"+t.toString(32)+"_";return e.memoizedState=a},useHostTransitionStatus:Ms,useFormState:ur,useActionState:ur,useOptimistic:function(e){var a=Ne();a.memoizedState=a.baseState=e;var t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return a.queue=t,a=Ts.bind(null,_,!0,t),t.dispatch=a,[e,a]},useMemoCache:ys,useCacheRefresh:function(){return Ne().memoizedState=cg.bind(null,_)},useEffectEvent:function(e){var a=Ne(),t={impl:e};return a.memoizedState=t,function(){if((Y&2)!==0)throw Error(I(440));return t.impl.apply(void 0,arguments)}}},Ds={readContext:Re,use:qf,useCallback:mm,useContext:Re,useEffect:vs,useImperativeHandle:cm,useInsertionEffect:sm,useLayoutEffect:im,useMemo:pm,useReducer:Po,useRef:nm,useState:function(){return Po(Ja)},useDebugValue:bs,useDeferredValue:function(e,a){var t=he();return hm(t,ee.memoizedState,e,a)},useTransition:function(){var e=Po(Ja)[0],a=he().memoizedState;return[typeof e=="boolean"?e:Zu(e),a]},useSyncExternalStore:Kc,useId:Sm,useHostTransitionStatus:Ms,useFormState:or,useActionState:or,useOptimistic:function(e,a){var t=he();return tm(t,ee,e,a)},useMemoCache:ys,useCacheRefresh:Cm};Ds.useEffectEvent=dm;var Am={readContext:Re,use:qf,useCallback:mm,useContext:Re,useEffect:vs,useImperativeHandle:cm,useInsertionEffect:sm,useLayoutEffect:im,useMemo:pm,useReducer:Un,useRef:nm,useState:function(){return Un(Ja)},useDebugValue:bs,useDeferredValue:function(e,a){var t=he();return ee===null?As(t,e,a):hm(t,ee.memoizedState,e,a)},useTransition:function(){var e=Un(Ja)[0],a=he().memoizedState;return[typeof e=="boolean"?e:Zu(e),a]},useSyncExternalStore:Kc,useId:Sm,useHostTransitionStatus:Ms,useFormState:fr,useActionState:fr,useOptimistic:function(e,a){var t=he();return ee!==null?tm(t,ee,e,a):(t.baseState=e,[e,t.queue.dispatch])},useMemoCache:ys,useCacheRefresh:Cm};Am.useEffectEvent=dm;function qn(e,a,t,l){a=e.memoizedState,t=t(l,a),t=t==null?a:de({},a,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}var Dd={enqueueSetState:function(e,a,t){e=e._reactInternals;var l=aa(),u=xt(l);u.payload=a,t!=null&&(u.callback=t),a=St(e,u,l),a!==null&&(Xe(a,e,l),Su(a,e,l))},enqueueReplaceState:function(e,a,t){e=e._reactInternals;var l=aa(),u=xt(l);u.tag=1,u.payload=a,t!=null&&(u.callback=t),a=St(e,u,l),a!==null&&(Xe(a,e,l),Su(a,e,l))},enqueueForceUpdate:function(e,a){e=e._reactInternals;var t=aa(),l=xt(t);l.tag=2,a!=null&&(l.callback=a),a=St(e,l,t),a!==null&&(Xe(a,e,t),Su(a,e,t))}};function dr(e,a,t,l,u,o,f){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(l,o,f):a.prototype&&a.prototype.isPureReactComponent?!ku(t,l)||!ku(u,o):!0}function sr(e,a,t,l){e=a.state,typeof a.componentWillReceiveProps=="function"&&a.componentWillReceiveProps(t,l),typeof a.UNSAFE_componentWillReceiveProps=="function"&&a.UNSAFE_componentWillReceiveProps(t,l),a.state!==e&&Dd.enqueueReplaceState(a,a.state,null)}function Qt(e,a){var t=a;if("ref"in a){t={};for(var l in a)l!=="ref"&&(t[l]=a[l])}if(e=e.defaultProps){t===a&&(t=de({},t));for(var u in e)t[u]===void 0&&(t[u]=e[u])}return t}function Mm(e){lf(e)}function Tm(e){console.error(e)}function Dm(e){lf(e)}function mf(e,a){try{var t=e.onUncaughtError;t(a.value,{componentStack:a.stack})}catch(l){setTimeout(function(){throw l})}}function ir(e,a,t){try{var l=e.onCaughtError;l(t.value,{componentStack:t.stack,errorBoundary:a.tag===1?a.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function wd(e,a,t){return t=xt(t),t.tag=3,t.payload={element:null},t.callback=function(){mf(e,a)},t}function wm(e){return e=xt(e),e.tag=3,e}function Bm(e,a,t,l){var u=t.type.getDerivedStateFromError;if(typeof u=="function"){var o=l.value;e.payload=function(){return u(o)},e.callback=function(){ir(a,t,l)}}var f=t.stateNode;f!==null&&typeof f.componentDidCatch=="function"&&(e.callback=function(){ir(a,t,l),typeof u!="function"&&(Ct===null?Ct=new Set([this]):Ct.add(this));var n=l.stack;this.componentDidCatch(l.value,{componentStack:n!==null?n:""})})}function pg(e,a,t,l,u){if(t.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){if(a=t.alternate,a!==null&&Pl(a,t,u,!0),t=la.current,t!==null){switch(t.tag){case 31:case 13:return ma===null?xf():t.alternate===null&&me===0&&(me=3),t.flags&=-257,t.flags|=65536,t.lanes=u,l===nf?t.flags|=16384:(a=t.updateQueue,a===null?t.updateQueue=new Set([l]):a.add(l),Yn(e,l,u)),!1;case 22:return t.flags|=65536,l===nf?t.flags|=16384:(a=t.updateQueue,a===null?(a={transitions:null,markerInstances:null,retryQueue:new Set([l])},t.updateQueue=a):(t=a.retryQueue,t===null?a.retryQueue=new Set([l]):t.add(l)),Yn(e,l,u)),!1}throw Error(I(435,t.tag))}return Yn(e,l,u),xf(),!1}if(Q)return a=la.current,a!==null?((a.flags&65536)===0&&(a.flags|=256),a.flags|=65536,a.lanes=u,l!==Ld&&(e=Error(I(422),{cause:l}),zu(ra(e,t)))):(l!==Ld&&(a=Error(I(423),{cause:l}),zu(ra(a,t))),e=e.current.alternate,e.flags|=65536,u&=-u,e.lanes|=u,l=ra(l,t),u=wd(e.stateNode,l,u),On(e,u),me!==4&&(me=2)),!1;var o=Error(I(520),{cause:l});if(o=ra(o,t),Au===null?Au=[o]:Au.push(o),me!==4&&(me=2),a===null)return!0;l=ra(l,t),t=a;do{switch(t.tag){case 3:return t.flags|=65536,e=u&-u,t.lanes|=e,e=wd(t.stateNode,l,e),On(t,e),!1;case 1:if(a=t.type,o=t.stateNode,(t.flags&128)===0&&(typeof a.getDerivedStateFromError=="function"||o!==null&&typeof o.componentDidCatch=="function"&&(Ct===null||!Ct.has(o))))return t.flags|=65536,u&=-u,t.lanes|=u,u=wm(u),Bm(u,e,t,l),On(t,u),!1}t=t.return}while(t!==null);return!1}var ws=Error(I(461)),Se=!1;function we(e,a,t,l){a.child=e===null?Vc(a,null,t,l):Vt(a,e.child,t,l)}function rr(e,a,t,l,u){t=t.render;var o=a.ref;if("ref"in l){var f={};for(var n in l)n!=="ref"&&(f[n]=l[n])}else f=l;return Pt(a),l=gs(e,a,t,f,o,u),n=xs(),e!==null&&!Se?(Ss(e,a,u),Wa(e,a,u)):(Q&&n&&ss(a),a.flags|=1,we(e,a,l,u),a.child)}function cr(e,a,t,l,u){if(e===null){var o=t.type;return typeof o=="function"&&!ds(o)&&o.defaultProps===void 0&&t.compare===null?(a.tag=15,a.type=o,km(e,a,o,l,u)):(e=Go(t.type,null,l,a,a.mode,u),e.ref=a.ref,e.return=a,a.child=e)}if(o=e.child,!Bs(e,u)){var f=o.memoizedProps;if(t=t.compare,t=t!==null?t:ku,t(f,l)&&e.ref===a.ref)return Wa(e,a,u)}return a.flags|=1,e=Qa(o,l),e.ref=a.ref,e.return=a,a.child=e}function km(e,a,t,l,u){if(e!==null){var o=e.memoizedProps;if(ku(o,l)&&e.ref===a.ref)if(Se=!1,a.pendingProps=l=o,Bs(e,u))(e.flags&131072)!==0&&(Se=!0);else return a.lanes=e.lanes,Wa(e,a,u)}return Bd(e,a,t,l,u)}function Rm(e,a,t,l){var u=l.children,o=e!==null?e.memoizedState:null;if(e===null&&a.stateNode===null&&(a.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),l.mode==="hidden"){if((a.flags&128)!==0){if(o=o!==null?o.baseLanes|t:t,e!==null){for(l=a.child=e.child,u=0;l!==null;)u=u|l.lanes|l.childLanes,l=l.sibling;l=u&~o}else l=0,a.child=null;return mr(e,a,o,t,l)}if((t&536870912)!==0)a.memoizedState={baseLanes:0,cachePool:null},e!==null&&_o(a,o!==null?o.cachePool:null),o!==null?ar(a,o):vd(),Yc(a);else return l=a.lanes=536870912,mr(e,a,o!==null?o.baseLanes|t:t,t,l)}else o!==null?(_o(a,o.cachePool),ar(a,o),st(a),a.memoizedState=null):(e!==null&&_o(a,null),vd(),st(a));return we(e,a,u,t),a.child}function mu(e,a){return e!==null&&e.tag===22||a.stateNode!==null||(a.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.sibling}function mr(e,a,t,l,u){var o=cs();return o=o===null?null:{parent:xe._currentValue,pool:o},a.memoizedState={baseLanes:t,cachePool:o},e!==null&&_o(a,null),vd(),Yc(a),e!==null&&Pl(e,a,l,!0),a.childLanes=u,null}function Xo(e,a){return a=pf({mode:a.mode,children:a.children},e.mode),a.ref=e.ref,e.child=a,a.return=e,a}function pr(e,a,t){return Vt(a,e.child,null,t),e=Xo(a,a.pendingProps),e.flags|=2,Ze(a),a.memoizedState=null,e}function hg(e,a,t){var l=a.pendingProps,u=(a.flags&128)!==0;if(a.flags&=-129,e===null){if(Q){if(l.mode==="hidden")return e=Xo(a,l),a.lanes=536870912,mu(null,e);if(bd(a),(e=ne)?(e=bp(e,ca),e=e!==null&&e.data==="&"?e:null,e!==null&&(a.memoizedState={dehydrated:e,treeContext:At!==null?{id:Ma,overflow:Ta}:null,retryLane:536870912,hydrationErrors:null},t=Ec(e),t.return=a,a.child=t,ke=a,ne=null)):e=null,e===null)throw Mt(a);return a.lanes=536870912,null}return Xo(a,l)}var o=e.memoizedState;if(o!==null){var f=o.dehydrated;if(bd(a),u)if(a.flags&256)a.flags&=-257,a=pr(e,a,t);else if(a.memoizedState!==null)a.child=e.child,a.flags|=128,a=null;else throw Error(I(558));else if(Se||Pl(e,a,t,!1),u=(t&e.childLanes)!==0,Se||u){if(l=te,l!==null&&(f=sc(l,t),f!==0&&f!==o.retryLane))throw o.retryLane=f,Kt(e,f),Xe(l,e,f),ws;xf(),a=pr(e,a,t)}else e=o.treeContext,ne=pa(f.nextSibling),ke=a,Q=!0,gt=null,ca=!1,e!==null&&Fc(a,e),a=Xo(a,l),a.flags|=4096;return a}return e=Qa(e.child,{mode:l.mode,children:l.children}),e.ref=a.ref,a.child=e,e.return=a,e}function Qo(e,a){var t=a.ref;if(t===null)e!==null&&e.ref!==null&&(a.flags|=4194816);else{if(typeof t!="function"&&typeof t!="object")throw Error(I(284));(e===null||e.ref!==t)&&(a.flags|=4194816)}}function Bd(e,a,t,l,u){return Pt(a),t=gs(e,a,t,l,void 0,u),l=xs(),e!==null&&!Se?(Ss(e,a,u),Wa(e,a,u)):(Q&&l&&ss(a),a.flags|=1,we(e,a,t,u),a.child)}function hr(e,a,t,l,u,o){return Pt(a),a.updateQueue=null,t=Zc(a,l,t,u),jc(e),l=xs(),e!==null&&!Se?(Ss(e,a,o),Wa(e,a,o)):(Q&&l&&ss(a),a.flags|=1,we(e,a,t,o),a.child)}function Lr(e,a,t,l,u){if(Pt(a),a.stateNode===null){var o=Sl,f=t.contextType;typeof f=="object"&&f!==null&&(o=Re(f)),o=new t(l,o),a.memoizedState=o.state!==null&&o.state!==void 0?o.state:null,o.updater=Dd,a.stateNode=o,o._reactInternals=a,o=a.stateNode,o.props=l,o.state=a.memoizedState,o.refs={},ps(a),f=t.contextType,o.context=typeof f=="object"&&f!==null?Re(f):Sl,o.state=a.memoizedState,f=t.getDerivedStateFromProps,typeof f=="function"&&(qn(a,t,f,l),o.state=a.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof o.getSnapshotBeforeUpdate=="function"||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(f=o.state,typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount(),f!==o.state&&Dd.enqueueReplaceState(o,o.state,null),yu(a,l,o,u),Cu(),o.state=a.memoizedState),typeof o.componentDidMount=="function"&&(a.flags|=4194308),l=!0}else if(e===null){o=a.stateNode;var n=a.memoizedProps,d=Qt(t,n);o.props=d;var r=o.context,s=t.contextType;f=Sl,typeof s=="object"&&s!==null&&(f=Re(s));var x=t.getDerivedStateFromProps;s=typeof x=="function"||typeof o.getSnapshotBeforeUpdate=="function",n=a.pendingProps!==n,s||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(n||r!==f)&&sr(a,o,l,f),ft=!1;var h=a.memoizedState;o.state=h,yu(a,l,o,u),Cu(),r=a.memoizedState,n||h!==r||ft?(typeof x=="function"&&(qn(a,t,x,l),r=a.memoizedState),(d=ft||dr(a,t,d,l,h,r,f))?(s||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount=="function"&&(a.flags|=4194308)):(typeof o.componentDidMount=="function"&&(a.flags|=4194308),a.memoizedProps=l,a.memoizedState=r),o.props=l,o.state=r,o.context=f,l=d):(typeof o.componentDidMount=="function"&&(a.flags|=4194308),l=!1)}else{o=a.stateNode,yd(e,a),f=a.memoizedProps,s=Qt(t,f),o.props=s,x=a.pendingProps,h=o.context,r=t.contextType,d=Sl,typeof r=="object"&&r!==null&&(d=Re(r)),n=t.getDerivedStateFromProps,(r=typeof n=="function"||typeof o.getSnapshotBeforeUpdate=="function")||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(f!==x||h!==d)&&sr(a,o,l,d),ft=!1,h=a.memoizedState,o.state=h,yu(a,l,o,u),Cu();var m=a.memoizedState;f!==x||h!==m||ft||e!==null&&e.dependencies!==null&&ff(e.dependencies)?(typeof n=="function"&&(qn(a,t,n,l),m=a.memoizedState),(s=ft||dr(a,t,s,l,h,m,d)||e!==null&&e.dependencies!==null&&ff(e.dependencies))?(r||typeof o.UNSAFE_componentWillUpdate!="function"&&typeof o.componentWillUpdate!="function"||(typeof o.componentWillUpdate=="function"&&o.componentWillUpdate(l,m,d),typeof o.UNSAFE_componentWillUpdate=="function"&&o.UNSAFE_componentWillUpdate(l,m,d)),typeof o.componentDidUpdate=="function"&&(a.flags|=4),typeof o.getSnapshotBeforeUpdate=="function"&&(a.flags|=1024)):(typeof o.componentDidUpdate!="function"||f===e.memoizedProps&&h===e.memoizedState||(a.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&h===e.memoizedState||(a.flags|=1024),a.memoizedProps=l,a.memoizedState=m),o.props=l,o.state=m,o.context=d,l=s):(typeof o.componentDidUpdate!="function"||f===e.memoizedProps&&h===e.memoizedState||(a.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||f===e.memoizedProps&&h===e.memoizedState||(a.flags|=1024),l=!1)}return o=l,Qo(e,a),l=(a.flags&128)!==0,o||l?(o=a.stateNode,t=l&&typeof t.getDerivedStateFromError!="function"?null:o.render(),a.flags|=1,e!==null&&l?(a.child=Vt(a,e.child,null,u),a.child=Vt(a,null,t,u)):we(e,a,t,u),a.memoizedState=o.state,e=a.child):e=Wa(e,a,u),e}function gr(e,a,t,l){return _t(),a.flags|=256,we(e,a,t,l),a.child}var En={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Hn(e){return{baseLanes:e,cachePool:Gc()}}function Fn(e,a,t){return e=e!==null?e.childLanes&~t:0,a&&(e|=Je),e}function zm(e,a,t){var l=a.pendingProps,u=!1,o=(a.flags&128)!==0,f;if((f=o)||(f=e!==null&&e.memoizedState===null?!1:(pe.current&2)!==0),f&&(u=!0,a.flags&=-129),f=(a.flags&32)!==0,a.flags&=-33,e===null){if(Q){if(u?dt(a):st(a),(e=ne)?(e=bp(e,ca),e=e!==null&&e.data!=="&"?e:null,e!==null&&(a.memoizedState={dehydrated:e,treeContext:At!==null?{id:Ma,overflow:Ta}:null,retryLane:536870912,hydrationErrors:null},t=Ec(e),t.return=a,a.child=t,ke=a,ne=null)):e=null,e===null)throw Mt(a);return Vd(e)?a.lanes=32:a.lanes=536870912,null}var n=l.children;return l=l.fallback,u?(st(a),u=a.mode,n=pf({mode:"hidden",children:n},u),l=Ht(l,u,t,null),n.return=a,l.return=a,n.sibling=l,a.child=n,l=a.child,l.memoizedState=Hn(t),l.childLanes=Fn(e,f,t),a.memoizedState=En,mu(null,l)):(dt(a),kd(a,n))}var d=e.memoizedState;if(d!==null&&(n=d.dehydrated,n!==null)){if(o)a.flags&256?(dt(a),a.flags&=-257,a=Nn(e,a,t)):a.memoizedState!==null?(st(a),a.child=e.child,a.flags|=128,a=null):(st(a),n=l.fallback,u=a.mode,l=pf({mode:"visible",children:l.children},u),n=Ht(n,u,t,null),n.flags|=2,l.return=a,n.return=a,l.sibling=n,a.child=l,Vt(a,e.child,null,t),l=a.child,l.memoizedState=Hn(t),l.childLanes=Fn(e,f,t),a.memoizedState=En,a=mu(null,l));else if(dt(a),Vd(n)){if(f=n.nextSibling&&n.nextSibling.dataset,f)var r=f.dgst;f=r,l=Error(I(419)),l.stack="",l.digest=f,zu({value:l,source:null,stack:null}),a=Nn(e,a,t)}else if(Se||Pl(e,a,t,!1),f=(t&e.childLanes)!==0,Se||f){if(f=te,f!==null&&(l=sc(f,t),l!==0&&l!==d.retryLane))throw d.retryLane=l,Kt(e,l),Xe(f,e,l),ws;Pd(n)||xf(),a=Nn(e,a,t)}else Pd(n)?(a.flags|=192,a.child=e.child,a=null):(e=d.treeContext,ne=pa(n.nextSibling),ke=a,Q=!0,gt=null,ca=!1,e!==null&&Fc(a,e),a=kd(a,l.children),a.flags|=4096);return a}return u?(st(a),n=l.fallback,u=a.mode,d=e.child,r=d.sibling,l=Qa(d,{mode:"hidden",children:l.children}),l.subtreeFlags=d.subtreeFlags&65011712,r!==null?n=Qa(r,n):(n=Ht(n,u,t,null),n.flags|=2),n.return=a,l.return=a,l.sibling=n,a.child=l,mu(null,l),l=a.child,n=e.child.memoizedState,n===null?n=Hn(t):(u=n.cachePool,u!==null?(d=xe._currentValue,u=u.parent!==d?{parent:d,pool:d}:u):u=Gc(),n={baseLanes:n.baseLanes|t,cachePool:u}),l.memoizedState=n,l.childLanes=Fn(e,f,t),a.memoizedState=En,mu(e.child,l)):(dt(a),t=e.child,e=t.sibling,t=Qa(t,{mode:"visible",children:l.children}),t.return=a,t.sibling=null,e!==null&&(f=a.deletions,f===null?(a.deletions=[e],a.flags|=16):f.push(e)),a.child=t,a.memoizedState=null,t)}function kd(e,a){return a=pf({mode:"visible",children:a},e.mode),a.return=e,e.child=a}function pf(e,a){return e=Ke(22,e,null,a),e.lanes=0,e}function Nn(e,a,t){return Vt(a,e.child,null,t),e=kd(a,a.pendingProps.children),e.flags|=2,a.memoizedState=null,e}function xr(e,a,t){e.lanes|=a;var l=e.alternate;l!==null&&(l.lanes|=a),xd(e.return,a,t)}function Gn(e,a,t,l,u,o){var f=e.memoizedState;f===null?e.memoizedState={isBackwards:a,rendering:null,renderingStartTime:0,last:l,tail:t,tailMode:u,treeForkCount:o}:(f.isBackwards=a,f.rendering=null,f.renderingStartTime=0,f.last=l,f.tail=t,f.tailMode=u,f.treeForkCount=o)}function Om(e,a,t){var l=a.pendingProps,u=l.revealOrder,o=l.tail;l=l.children;var f=pe.current,n=(f&2)!==0;if(n?(f=f&1|2,a.flags|=128):f&=1,le(pe,f),we(e,a,l,t),l=Q?Ru:0,!n&&e!==null&&(e.flags&128)!==0)e:for(e=a.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&xr(e,t,a);else if(e.tag===19)xr(e,t,a);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===a)break e;for(;e.sibling===null;){if(e.return===null||e.return===a)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(u){case"forwards":for(t=a.child,u=null;t!==null;)e=t.alternate,e!==null&&sf(e)===null&&(u=t),t=t.sibling;t=u,t===null?(u=a.child,a.child=null):(u=t.sibling,t.sibling=null),Gn(a,!1,u,t,o,l);break;case"backwards":case"unstable_legacy-backwards":for(t=null,u=a.child,a.child=null;u!==null;){if(e=u.alternate,e!==null&&sf(e)===null){a.child=u;break}e=u.sibling,u.sibling=t,t=u,u=e}Gn(a,!0,t,null,o,l);break;case"together":Gn(a,!1,null,null,void 0,l);break;default:a.memoizedState=null}return a.child}function Wa(e,a,t){if(e!==null&&(a.dependencies=e.dependencies),Dt|=a.lanes,(t&a.childLanes)===0)if(e!==null){if(Pl(e,a,t,!1),(t&a.childLanes)===0)return null}else return null;if(e!==null&&a.child!==e.child)throw Error(I(153));if(a.child!==null){for(e=a.child,t=Qa(e,e.pendingProps),a.child=t,t.return=a;e.sibling!==null;)e=e.sibling,t=t.sibling=Qa(e,e.pendingProps),t.return=a;t.sibling=null}return a.child}function Bs(e,a){return(e.lanes&a)!==0?!0:(e=e.dependencies,!!(e!==null&&ff(e)))}function Lg(e,a,t){switch(a.tag){case 3:$o(a,a.stateNode.containerInfo),nt(a,xe,e.memoizedState.cache),_t();break;case 27:case 5:od(a);break;case 4:$o(a,a.stateNode.containerInfo);break;case 10:nt(a,a.type,a.memoizedProps.value);break;case 31:if(a.memoizedState!==null)return a.flags|=128,bd(a),null;break;case 13:var l=a.memoizedState;if(l!==null)return l.dehydrated!==null?(dt(a),a.flags|=128,null):(t&a.child.childLanes)!==0?zm(e,a,t):(dt(a),e=Wa(e,a,t),e!==null?e.sibling:null);dt(a);break;case 19:var u=(e.flags&128)!==0;if(l=(t&a.childLanes)!==0,l||(Pl(e,a,t,!1),l=(t&a.childLanes)!==0),u){if(l)return Om(e,a,t);a.flags|=128}if(u=a.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),le(pe,pe.current),l)break;return null;case 22:return a.lanes=0,Rm(e,a,t,a.pendingProps);case 24:nt(a,xe,e.memoizedState.cache)}return Wa(e,a,t)}function Um(e,a,t){if(e!==null)if(e.memoizedProps!==a.pendingProps)Se=!0;else{if(!Bs(e,t)&&(a.flags&128)===0)return Se=!1,Lg(e,a,t);Se=(e.flags&131072)!==0}else Se=!1,Q&&(a.flags&1048576)!==0&&Hc(a,Ru,a.index);switch(a.lanes=0,a.tag){case 16:e:{var l=a.pendingProps;if(e=Ut(a.elementType),a.type=e,typeof e=="function")ds(e)?(l=Qt(e,l),a.tag=1,a=Lr(null,a,e,l,t)):(a.tag=0,a=Bd(null,a,e,l,t));else{if(e!=null){var u=e.$$typeof;if(u===jd){a.tag=11,a=rr(null,a,e,l,t);break e}else if(u===Zd){a.tag=14,a=cr(null,a,e,l,t);break e}}throw a=ld(e)||e,Error(I(306,a,""))}}return a;case 0:return Bd(e,a,a.type,a.pendingProps,t);case 1:return l=a.type,u=Qt(l,a.pendingProps),Lr(e,a,l,u,t);case 3:e:{if($o(a,a.stateNode.containerInfo),e===null)throw Error(I(387));l=a.pendingProps;var o=a.memoizedState;u=o.element,yd(e,a),yu(a,l,null,t);var f=a.memoizedState;if(l=f.cache,nt(a,xe,l),l!==o.cache&&Sd(a,[xe],t,!0),Cu(),l=f.element,o.isDehydrated)if(o={element:l,isDehydrated:!1,cache:f.cache},a.updateQueue.baseState=o,a.memoizedState=o,a.flags&256){a=gr(e,a,l,t);break e}else if(l!==u){u=ra(Error(I(424)),a),zu(u),a=gr(e,a,l,t);break e}else{switch(e=a.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}for(ne=pa(e.firstChild),ke=a,Q=!0,gt=null,ca=!0,t=Vc(a,null,l,t),a.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling}else{if(_t(),l===u){a=Wa(e,a,t);break e}we(e,a,l,t)}a=a.child}return a;case 26:return Qo(e,a),e===null?(t=Nr(a.type,null,a.pendingProps,null))?a.memoizedState=t:Q||(t=a.type,e=a.pendingProps,l=If(Lt.current).createElement(t),l[Be]=a,l[Qe]=e,ze(l,t,e),be(l),a.stateNode=l):a.memoizedState=Nr(a.type,e.memoizedProps,a.pendingProps,e.memoizedState),null;case 27:return od(a),e===null&&Q&&(l=a.stateNode=Ap(a.type,a.pendingProps,Lt.current),ke=a,ca=!0,u=ne,Bt(a.type)?(Xd=u,ne=pa(l.firstChild)):ne=u),we(e,a,a.pendingProps.children,t),Qo(e,a),e===null&&(a.flags|=4194304),a.child;case 5:return e===null&&Q&&((u=l=ne)&&(l=Vg(l,a.type,a.pendingProps,ca),l!==null?(a.stateNode=l,ke=a,ne=pa(l.firstChild),ca=!1,u=!0):u=!1),u||Mt(a)),od(a),u=a.type,o=a.pendingProps,f=e!==null?e.memoizedProps:null,l=o.children,Gd(u,o)?l=null:f!==null&&Gd(u,f)&&(a.flags|=32),a.memoizedState!==null&&(u=gs(e,a,ng,null,null,t),Fu._currentValue=u),Qo(e,a),we(e,a,l,t),a.child;case 6:return e===null&&Q&&((e=t=ne)&&(t=Xg(t,a.pendingProps,ca),t!==null?(a.stateNode=t,ke=a,ne=null,e=!0):e=!1),e||Mt(a)),null;case 13:return zm(e,a,t);case 4:return $o(a,a.stateNode.containerInfo),l=a.pendingProps,e===null?a.child=Vt(a,null,l,t):we(e,a,l,t),a.child;case 11:return rr(e,a,a.type,a.pendingProps,t);case 7:return we(e,a,a.pendingProps,t),a.child;case 8:return we(e,a,a.pendingProps.children,t),a.child;case 12:return we(e,a,a.pendingProps.children,t),a.child;case 10:return l=a.pendingProps,nt(a,a.type,l.value),we(e,a,l.children,t),a.child;case 9:return u=a.type._context,l=a.pendingProps.children,Pt(a),u=Re(u),l=l(u),a.flags|=1,we(e,a,l,t),a.child;case 14:return cr(e,a,a.type,a.pendingProps,t);case 15:return km(e,a,a.type,a.pendingProps,t);case 19:return Om(e,a,t);case 31:return hg(e,a,t);case 22:return Rm(e,a,t,a.pendingProps);case 24:return Pt(a),l=Re(xe),e===null?(u=cs(),u===null&&(u=te,o=rs(),u.pooledCache=o,o.refCount++,o!==null&&(u.pooledCacheLanes|=t),u=o),a.memoizedState={parent:l,cache:u},ps(a),nt(a,xe,u)):((e.lanes&t)!==0&&(yd(e,a),yu(a,null,null,t),Cu()),u=e.memoizedState,o=a.memoizedState,u.parent!==l?(u={parent:l,cache:l},a.memoizedState=u,a.lanes===0&&(a.memoizedState=a.updateQueue.baseState=u),nt(a,xe,l)):(l=o.cache,nt(a,xe,l),l!==u.cache&&Sd(a,[xe],t,!0))),we(e,a,a.pendingProps.children,t),a.child;case 29:throw a.pendingProps}throw Error(I(156,a.tag))}function Ea(e){e.flags|=4}function _n(e,a,t,l,u){if((a=(e.mode&32)!==0)&&(a=!1),a){if(e.flags|=16777216,(u&335544128)===u)if(e.stateNode.complete)e.flags|=8192;else if(op())e.flags|=8192;else throw Nt=nf,ms}else e.flags&=-16777217}function Sr(e,a){if(a.type!=="stylesheet"||(a.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!Dp(a))if(op())e.flags|=8192;else throw Nt=nf,ms}function Bo(e,a){a!==null&&(e.flags|=4),e.flags&16384&&(a=e.tag!==22?fc():536870912,e.lanes|=a,ql|=a)}function fu(e,a){if(!Q)switch(e.tailMode){case"hidden":a=e.tail;for(var t=null;a!==null;)a.alternate!==null&&(t=a),a=a.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var l=null;t!==null;)t.alternate!==null&&(l=t),t=t.sibling;l===null?a||e.tail===null?e.tail=null:e.tail.sibling=null:l.sibling=null}}function fe(e){var a=e.alternate!==null&&e.alternate.child===e.child,t=0,l=0;if(a)for(var u=e.child;u!==null;)t|=u.lanes|u.childLanes,l|=u.subtreeFlags&65011712,l|=u.flags&65011712,u.return=e,u=u.sibling;else for(u=e.child;u!==null;)t|=u.lanes|u.childLanes,l|=u.subtreeFlags,l|=u.flags,u.return=e,u=u.sibling;return e.subtreeFlags|=l,e.childLanes=t,a}function gg(e,a,t){var l=a.pendingProps;switch(is(a),a.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return fe(a),null;case 1:return fe(a),null;case 3:return t=a.stateNode,l=null,e!==null&&(l=e.memoizedState.cache),a.memoizedState.cache!==l&&(a.flags|=2048),Ya(xe),Bl(),t.pendingContext&&(t.context=t.pendingContext,t.pendingContext=null),(e===null||e.child===null)&&(nl(a)?Ea(a):e===null||e.memoizedState.isDehydrated&&(a.flags&256)===0||(a.flags|=1024,zn())),fe(a),null;case 26:var u=a.type,o=a.memoizedState;return e===null?(Ea(a),o!==null?(fe(a),Sr(a,o)):(fe(a),_n(a,u,null,l,t))):o?o!==e.memoizedState?(Ea(a),fe(a),Sr(a,o)):(fe(a),a.flags&=-16777217):(e=e.memoizedProps,e!==l&&Ea(a),fe(a),_n(a,u,e,l,t)),null;case 27:if(ef(a),t=Lt.current,u=a.type,e!==null&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(!l){if(a.stateNode===null)throw Error(I(166));return fe(a),null}e=wa.current,nl(a)?ji(a,e):(e=Ap(u,l,t),a.stateNode=e,Ea(a))}return fe(a),null;case 5:if(ef(a),u=a.type,e!==null&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(!l){if(a.stateNode===null)throw Error(I(166));return fe(a),null}if(o=wa.current,nl(a))ji(a,o);else{var f=If(Lt.current);switch(o){case 1:o=f.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:o=f.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":o=f.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":o=f.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":o=f.createElement("div"),o.innerHTML="<script><\\/script>",o=o.removeChild(o.firstChild);break;case"select":o=typeof l.is=="string"?f.createElement("select",{is:l.is}):f.createElement("select"),l.multiple?o.multiple=!0:l.size&&(o.size=l.size);break;default:o=typeof l.is=="string"?f.createElement(u,{is:l.is}):f.createElement(u)}}o[Be]=a,o[Qe]=l;e:for(f=a.child;f!==null;){if(f.tag===5||f.tag===6)o.appendChild(f.stateNode);else if(f.tag!==4&&f.tag!==27&&f.child!==null){f.child.return=f,f=f.child;continue}if(f===a)break e;for(;f.sibling===null;){if(f.return===null||f.return===a)break e;f=f.return}f.sibling.return=f.return,f=f.sibling}a.stateNode=o;e:switch(ze(o,u,l),u){case"button":case"input":case"select":case"textarea":l=!!l.autoFocus;break e;case"img":l=!0;break e;default:l=!1}l&&Ea(a)}}return fe(a),_n(a,a.type,e===null?null:e.memoizedProps,a.pendingProps,t),null;case 6:if(e&&a.stateNode!=null)e.memoizedProps!==l&&Ea(a);else{if(typeof l!="string"&&a.stateNode===null)throw Error(I(166));if(e=Lt.current,nl(a)){if(e=a.stateNode,t=a.memoizedProps,l=null,u=ke,u!==null)switch(u.tag){case 27:case 5:l=u.memoizedProps}e[Be]=a,e=!!(e.nodeValue===t||l!==null&&l.suppressHydrationWarning===!0||yp(e.nodeValue,t)),e||Mt(a,!0)}else e=If(e).createTextNode(l),e[Be]=a,a.stateNode=e}return fe(a),null;case 31:if(t=a.memoizedState,e===null||e.memoizedState!==null){if(l=nl(a),t!==null){if(e===null){if(!l)throw Error(I(318));if(e=a.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(I(557));e[Be]=a}else _t(),(a.flags&128)===0&&(a.memoizedState=null),a.flags|=4;fe(a),e=!1}else t=zn(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=t),e=!0;if(!e)return a.flags&256?(Ze(a),a):(Ze(a),null);if((a.flags&128)!==0)throw Error(I(558))}return fe(a),null;case 13:if(l=a.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(u=nl(a),l!==null&&l.dehydrated!==null){if(e===null){if(!u)throw Error(I(318));if(u=a.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(I(317));u[Be]=a}else _t(),(a.flags&128)===0&&(a.memoizedState=null),a.flags|=4;fe(a),u=!1}else u=zn(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=u),u=!0;if(!u)return a.flags&256?(Ze(a),a):(Ze(a),null)}return Ze(a),(a.flags&128)!==0?(a.lanes=t,a):(t=l!==null,e=e!==null&&e.memoizedState!==null,t&&(l=a.child,u=null,l.alternate!==null&&l.alternate.memoizedState!==null&&l.alternate.memoizedState.cachePool!==null&&(u=l.alternate.memoizedState.cachePool.pool),o=null,l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(o=l.memoizedState.cachePool.pool),o!==u&&(l.flags|=2048)),t!==e&&t&&(a.child.flags|=8192),Bo(a,a.updateQueue),fe(a),null);case 4:return Bl(),e===null&&Es(a.stateNode.containerInfo),fe(a),null;case 10:return Ya(a.type),fe(a),null;case 19:if(Ae(pe),l=a.memoizedState,l===null)return fe(a),null;if(u=(a.flags&128)!==0,o=l.rendering,o===null)if(u)fu(l,!1);else{if(me!==0||e!==null&&(e.flags&128)!==0)for(e=a.child;e!==null;){if(o=sf(e),o!==null){for(a.flags|=128,fu(l,!1),e=o.updateQueue,a.updateQueue=e,Bo(a,e),a.subtreeFlags=0,e=t,t=a.child;t!==null;)qc(t,e),t=t.sibling;return le(pe,pe.current&1|2),Q&&Ga(a,l.treeForkCount),a.child}e=e.sibling}l.tail!==null&&We()>Lf&&(a.flags|=128,u=!0,fu(l,!1),a.lanes=4194304)}else{if(!u)if(e=sf(o),e!==null){if(a.flags|=128,u=!0,e=e.updateQueue,a.updateQueue=e,Bo(a,e),fu(l,!0),l.tail===null&&l.tailMode==="hidden"&&!o.alternate&&!Q)return fe(a),null}else 2*We()-l.renderingStartTime>Lf&&t!==536870912&&(a.flags|=128,u=!0,fu(l,!1),a.lanes=4194304);l.isBackwards?(o.sibling=a.child,a.child=o):(e=l.last,e!==null?e.sibling=o:a.child=o,l.last=o)}return l.tail!==null?(e=l.tail,l.rendering=e,l.tail=e.sibling,l.renderingStartTime=We(),e.sibling=null,t=pe.current,le(pe,u?t&1|2:t&1),Q&&Ga(a,l.treeForkCount),e):(fe(a),null);case 22:case 23:return Ze(a),hs(),l=a.memoizedState!==null,e!==null?e.memoizedState!==null!==l&&(a.flags|=8192):l&&(a.flags|=8192),l?(t&536870912)!==0&&(a.flags&128)===0&&(fe(a),a.subtreeFlags&6&&(a.flags|=8192)):fe(a),t=a.updateQueue,t!==null&&Bo(a,t.retryQueue),t=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(t=e.memoizedState.cachePool.pool),l=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(l=a.memoizedState.cachePool.pool),l!==t&&(a.flags|=2048),e!==null&&Ae(Ft),null;case 24:return t=null,e!==null&&(t=e.memoizedState.cache),a.memoizedState.cache!==t&&(a.flags|=2048),Ya(xe),fe(a),null;case 25:return null;case 30:return null}throw Error(I(156,a.tag))}function xg(e,a){switch(is(a),a.tag){case 1:return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 3:return Ya(xe),Bl(),e=a.flags,(e&65536)!==0&&(e&128)===0?(a.flags=e&-65537|128,a):null;case 26:case 27:case 5:return ef(a),null;case 31:if(a.memoizedState!==null){if(Ze(a),a.alternate===null)throw Error(I(340));_t()}return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 13:if(Ze(a),e=a.memoizedState,e!==null&&e.dehydrated!==null){if(a.alternate===null)throw Error(I(340));_t()}return e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 19:return Ae(pe),null;case 4:return Bl(),null;case 10:return Ya(a.type),null;case 22:case 23:return Ze(a),hs(),e!==null&&Ae(Ft),e=a.flags,e&65536?(a.flags=e&-65537|128,a):null;case 24:return Ya(xe),null;case 25:return null;default:return null}}function qm(e,a){switch(is(a),a.tag){case 3:Ya(xe),Bl();break;case 26:case 27:case 5:ef(a);break;case 4:Bl();break;case 31:a.memoizedState!==null&&Ze(a);break;case 13:Ze(a);break;case 19:Ae(pe);break;case 10:Ya(a.type);break;case 22:case 23:Ze(a),hs(),e!==null&&Ae(Ft);break;case 24:Ya(xe)}}function Ku(e,a){try{var t=a.updateQueue,l=t!==null?t.lastEffect:null;if(l!==null){var u=l.next;t=u;do{if((t.tag&e)===e){l=void 0;var o=t.create,f=t.inst;l=o(),f.destroy=l}t=t.next}while(t!==u)}}catch(n){W(a,a.return,n)}}function Tt(e,a,t){try{var l=a.updateQueue,u=l!==null?l.lastEffect:null;if(u!==null){var o=u.next;l=o;do{if((l.tag&e)===e){var f=l.inst,n=f.destroy;if(n!==void 0){f.destroy=void 0,u=a;var d=t,r=n;try{r()}catch(s){W(u,d,s)}}}l=l.next}while(l!==o)}}catch(s){W(a,a.return,s)}}function Em(e){var a=e.updateQueue;if(a!==null){var t=e.stateNode;try{Qc(a,t)}catch(l){W(e,e.return,l)}}}function Hm(e,a,t){t.props=Qt(e.type,e.memoizedProps),t.state=e.memoizedState;try{t.componentWillUnmount()}catch(l){W(e,a,l)}}function vu(e,a){try{var t=e.ref;if(t!==null){switch(e.tag){case 26:case 27:case 5:var l=e.stateNode;break;case 30:l=e.stateNode;break;default:l=e.stateNode}typeof t=="function"?e.refCleanup=t(l):t.current=l}}catch(u){W(e,a,u)}}function Da(e,a){var t=e.ref,l=e.refCleanup;if(t!==null)if(typeof l=="function")try{l()}catch(u){W(e,a,u)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof t=="function")try{t(null)}catch(u){W(e,a,u)}else t.current=null}function Fm(e){var a=e.type,t=e.memoizedProps,l=e.stateNode;try{e:switch(a){case"button":case"input":case"select":case"textarea":t.autoFocus&&l.focus();break e;case"img":t.src?l.src=t.src:t.srcSet&&(l.srcset=t.srcSet)}}catch(u){W(e,e.return,u)}}function Pn(e,a,t){try{var l=e.stateNode;Hg(l,e.type,t,a),l[Qe]=a}catch(u){W(e,e.return,u)}}function Nm(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Bt(e.type)||e.tag===4}function Vn(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Nm(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Bt(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Rd(e,a,t){var l=e.tag;if(l===5||l===6)e=e.stateNode,a?(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t).insertBefore(e,a):(a=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.appendChild(e),t=t._reactRootContainer,t!=null||a.onclick!==null||(a.onclick=Va));else if(l!==4&&(l===27&&Bt(e.type)&&(t=e.stateNode,a=null),e=e.child,e!==null))for(Rd(e,a,t),e=e.sibling;e!==null;)Rd(e,a,t),e=e.sibling}function hf(e,a,t){var l=e.tag;if(l===5||l===6)e=e.stateNode,a?t.insertBefore(e,a):t.appendChild(e);else if(l!==4&&(l===27&&Bt(e.type)&&(t=e.stateNode),e=e.child,e!==null))for(hf(e,a,t),e=e.sibling;e!==null;)hf(e,a,t),e=e.sibling}function Gm(e){var a=e.stateNode,t=e.memoizedProps;try{for(var l=e.type,u=a.attributes;u.length;)a.removeAttributeNode(u[0]);ze(a,l,t),a[Be]=e,a[Qe]=t}catch(o){W(e,e.return,o)}}var _a=!1,ge=!1,Xn=!1,Cr=typeof WeakSet=="function"?WeakSet:Set,ve=null;function Sg(e,a){if(e=e.containerInfo,Fd=Mf,e=Dc(e),os(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var l=t.getSelection&&t.getSelection();if(l&&l.rangeCount!==0){t=l.anchorNode;var u=l.anchorOffset,o=l.focusNode;l=l.focusOffset;try{t.nodeType,o.nodeType}catch{t=null;break e}var f=0,n=-1,d=-1,r=0,s=0,x=e,h=null;a:for(;;){for(var m;x!==t||u!==0&&x.nodeType!==3||(n=f+u),x!==o||l!==0&&x.nodeType!==3||(d=f+l),x.nodeType===3&&(f+=x.nodeValue.length),(m=x.firstChild)!==null;)h=x,x=m;for(;;){if(x===e)break a;if(h===t&&++r===u&&(n=f),h===o&&++s===l&&(d=f),(m=x.nextSibling)!==null)break;x=h,h=x.parentNode}x=m}t=n===-1||d===-1?null:{start:n,end:d}}else t=null}t=t||{start:0,end:0}}else t=null;for(Nd={focusedElem:e,selectionRange:t},Mf=!1,ve=a;ve!==null;)if(a=ve,e=a.child,(a.subtreeFlags&1028)!==0&&e!==null)e.return=a,ve=e;else for(;ve!==null;){switch(a=ve,o=a.alternate,e=a.flags,a.tag){case 0:if((e&4)!==0&&(e=a.updateQueue,e=e!==null?e.events:null,e!==null))for(t=0;t<e.length;t++)u=e[t],u.ref.impl=u.nextImpl;break;case 11:case 15:break;case 1:if((e&1024)!==0&&o!==null){e=void 0,t=a,u=o.memoizedProps,o=o.memoizedState,l=t.stateNode;try{var L=Qt(t.type,u);e=l.getSnapshotBeforeUpdate(L,o),l.__reactInternalSnapshotBeforeUpdate=e}catch(w){W(t,t.return,w)}}break;case 3:if((e&1024)!==0){if(e=a.stateNode.containerInfo,t=e.nodeType,t===9)_d(e);else if(t===1)switch(e.nodeName){case"HEAD":case"HTML":case"BODY":_d(e);break;default:e.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((e&1024)!==0)throw Error(I(163))}if(e=a.sibling,e!==null){e.return=a.return,ve=e;break}ve=a.return}}function _m(e,a,t){var l=t.flags;switch(t.tag){case 0:case 11:case 15:Fa(e,t),l&4&&Ku(5,t);break;case 1:if(Fa(e,t),l&4)if(e=t.stateNode,a===null)try{e.componentDidMount()}catch(f){W(t,t.return,f)}else{var u=Qt(t.type,a.memoizedProps);a=a.memoizedState;try{e.componentDidUpdate(u,a,e.__reactInternalSnapshotBeforeUpdate)}catch(f){W(t,t.return,f)}}l&64&&Em(t),l&512&&vu(t,t.return);break;case 3:if(Fa(e,t),l&64&&(e=t.updateQueue,e!==null)){if(a=null,t.child!==null)switch(t.child.tag){case 27:case 5:a=t.child.stateNode;break;case 1:a=t.child.stateNode}try{Qc(e,a)}catch(f){W(t,t.return,f)}}break;case 27:a===null&&l&4&&Gm(t);case 26:case 5:Fa(e,t),a===null&&l&4&&Fm(t),l&512&&vu(t,t.return);break;case 12:Fa(e,t);break;case 31:Fa(e,t),l&4&&Xm(e,t);break;case 13:Fa(e,t),l&4&&Qm(e,t),l&64&&(e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(t=Dg.bind(null,t),Qg(e,t))));break;case 22:if(l=t.memoizedState!==null||_a,!l){a=a!==null&&a.memoizedState!==null||ge,u=_a;var o=ge;_a=l,(ge=a)&&!o?Na(e,t,(t.subtreeFlags&8772)!==0):Fa(e,t),_a=u,ge=o}break;case 30:break;default:Fa(e,t)}}function Pm(e){var a=e.alternate;a!==null&&(e.alternate=null,Pm(a)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(a=e.stateNode,a!==null&&$d(a)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var ie=null,Pe=!1;function Ha(e,a,t){for(t=t.child;t!==null;)Vm(e,a,t),t=t.sibling}function Vm(e,a,t){if($e&&typeof $e.onCommitFiberUnmount=="function")try{$e.onCommitFiberUnmount(Pu,t)}catch{}switch(t.tag){case 26:ge||Da(t,a),Ha(e,a,t),t.memoizedState?t.memoizedState.count--:t.stateNode&&(t=t.stateNode,t.parentNode.removeChild(t));break;case 27:ge||Da(t,a);var l=ie,u=Pe;Bt(t.type)&&(ie=t.stateNode,Pe=!1),Ha(e,a,t),Tu(t.stateNode),ie=l,Pe=u;break;case 5:ge||Da(t,a);case 6:if(l=ie,u=Pe,ie=null,Ha(e,a,t),ie=l,Pe=u,ie!==null)if(Pe)try{(ie.nodeType===9?ie.body:ie.nodeName==="HTML"?ie.ownerDocument.body:ie).removeChild(t.stateNode)}catch(o){W(t,a,o)}else try{ie.removeChild(t.stateNode)}catch(o){W(t,a,o)}break;case 18:ie!==null&&(Pe?(e=ie,Ur(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,t.stateNode),Nl(e)):Ur(ie,t.stateNode));break;case 4:l=ie,u=Pe,ie=t.stateNode.containerInfo,Pe=!0,Ha(e,a,t),ie=l,Pe=u;break;case 0:case 11:case 14:case 15:Tt(2,t,a),ge||Tt(4,t,a),Ha(e,a,t);break;case 1:ge||(Da(t,a),l=t.stateNode,typeof l.componentWillUnmount=="function"&&Hm(t,a,l)),Ha(e,a,t);break;case 21:Ha(e,a,t);break;case 22:ge=(l=ge)||t.memoizedState!==null,Ha(e,a,t),ge=l;break;default:Ha(e,a,t)}}function Xm(e,a){if(a.memoizedState===null&&(e=a.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Nl(e)}catch(t){W(a,a.return,t)}}}function Qm(e,a){if(a.memoizedState===null&&(e=a.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Nl(e)}catch(t){W(a,a.return,t)}}function Cg(e){switch(e.tag){case 31:case 13:case 19:var a=e.stateNode;return a===null&&(a=e.stateNode=new Cr),a;case 22:return e=e.stateNode,a=e._retryCache,a===null&&(a=e._retryCache=new Cr),a;default:throw Error(I(435,e.tag))}}function ko(e,a){var t=Cg(e);a.forEach(function(l){if(!t.has(l)){t.add(l);var u=wg.bind(null,e,l);l.then(u,u)}})}function Ge(e,a){var t=a.deletions;if(t!==null)for(var l=0;l<t.length;l++){var u=t[l],o=e,f=a,n=f;e:for(;n!==null;){switch(n.tag){case 27:if(Bt(n.type)){ie=n.stateNode,Pe=!1;break e}break;case 5:ie=n.stateNode,Pe=!1;break e;case 3:case 4:ie=n.stateNode.containerInfo,Pe=!0;break e}n=n.return}if(ie===null)throw Error(I(160));Vm(o,f,u),ie=null,Pe=!1,o=u.alternate,o!==null&&(o.return=null),u.return=null}if(a.subtreeFlags&13886)for(a=a.child;a!==null;)Ym(a,e),a=a.sibling}var Sa=null;function Ym(e,a){var t=e.alternate,l=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:Ge(a,e),_e(e),l&4&&(Tt(3,e,e.return),Ku(3,e),Tt(5,e,e.return));break;case 1:Ge(a,e),_e(e),l&512&&(ge||t===null||Da(t,t.return)),l&64&&_a&&(e=e.updateQueue,e!==null&&(l=e.callbacks,l!==null&&(t=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=t===null?l:t.concat(l))));break;case 26:var u=Sa;if(Ge(a,e),_e(e),l&512&&(ge||t===null||Da(t,t.return)),l&4){var o=t!==null?t.memoizedState:null;if(l=e.memoizedState,t===null)if(l===null)if(e.stateNode===null){e:{l=e.type,t=e.memoizedProps,u=u.ownerDocument||u;a:switch(l){case"title":o=u.getElementsByTagName("title")[0],(!o||o[Qu]||o[Be]||o.namespaceURI==="http://www.w3.org/2000/svg"||o.hasAttribute("itemprop"))&&(o=u.createElement(l),u.head.insertBefore(o,u.querySelector("head > title"))),ze(o,l,t),o[Be]=e,be(o),l=o;break e;case"link":var f=_r("link","href",u).get(l+(t.href||""));if(f){for(var n=0;n<f.length;n++)if(o=f[n],o.getAttribute("href")===(t.href==null||t.href===""?null:t.href)&&o.getAttribute("rel")===(t.rel==null?null:t.rel)&&o.getAttribute("title")===(t.title==null?null:t.title)&&o.getAttribute("crossorigin")===(t.crossOrigin==null?null:t.crossOrigin)){f.splice(n,1);break a}}o=u.createElement(l),ze(o,l,t),u.head.appendChild(o);break;case"meta":if(f=_r("meta","content",u).get(l+(t.content||""))){for(n=0;n<f.length;n++)if(o=f[n],o.getAttribute("content")===(t.content==null?null:""+t.content)&&o.getAttribute("name")===(t.name==null?null:t.name)&&o.getAttribute("property")===(t.property==null?null:t.property)&&o.getAttribute("http-equiv")===(t.httpEquiv==null?null:t.httpEquiv)&&o.getAttribute("charset")===(t.charSet==null?null:t.charSet)){f.splice(n,1);break a}}o=u.createElement(l),ze(o,l,t),u.head.appendChild(o);break;default:throw Error(I(468,l))}o[Be]=e,be(o),l=o}e.stateNode=l}else Pr(u,e.type,e.stateNode);else e.stateNode=Gr(u,l,e.memoizedProps);else o!==l?(o===null?t.stateNode!==null&&(t=t.stateNode,t.parentNode.removeChild(t)):o.count--,l===null?Pr(u,e.type,e.stateNode):Gr(u,l,e.memoizedProps)):l===null&&e.stateNode!==null&&Pn(e,e.memoizedProps,t.memoizedProps)}break;case 27:Ge(a,e),_e(e),l&512&&(ge||t===null||Da(t,t.return)),t!==null&&l&4&&Pn(e,e.memoizedProps,t.memoizedProps);break;case 5:if(Ge(a,e),_e(e),l&512&&(ge||t===null||Da(t,t.return)),e.flags&32){u=e.stateNode;try{Rl(u,"")}catch(L){W(e,e.return,L)}}l&4&&e.stateNode!=null&&(u=e.memoizedProps,Pn(e,u,t!==null?t.memoizedProps:u)),l&1024&&(Xn=!0);break;case 6:if(Ge(a,e),_e(e),l&4){if(e.stateNode===null)throw Error(I(162));l=e.memoizedProps,t=e.stateNode;try{t.nodeValue=l}catch(L){W(e,e.return,L)}}break;case 3:if(Zo=null,u=Sa,Sa=vf(a.containerInfo),Ge(a,e),Sa=u,_e(e),l&4&&t!==null&&t.memoizedState.isDehydrated)try{Nl(a.containerInfo)}catch(L){W(e,e.return,L)}Xn&&(Xn=!1,jm(e));break;case 4:l=Sa,Sa=vf(e.stateNode.containerInfo),Ge(a,e),_e(e),Sa=l;break;case 12:Ge(a,e),_e(e);break;case 31:Ge(a,e),_e(e),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,ko(e,l)));break;case 13:Ge(a,e),_e(e),e.child.flags&8192&&e.memoizedState!==null!=(t!==null&&t.memoizedState!==null)&&(Ff=We()),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,ko(e,l)));break;case 22:u=e.memoizedState!==null;var d=t!==null&&t.memoizedState!==null,r=_a,s=ge;if(_a=r||u,ge=s||d,Ge(a,e),ge=s,_a=r,_e(e),l&8192)e:for(a=e.stateNode,a._visibility=u?a._visibility&-2:a._visibility|1,u&&(t===null||d||_a||ge||qt(e)),t=null,a=e;;){if(a.tag===5||a.tag===26){if(t===null){d=t=a;try{if(o=d.stateNode,u)f=o.style,typeof f.setProperty=="function"?f.setProperty("display","none","important"):f.display="none";else{n=d.stateNode;var x=d.memoizedProps.style,h=x!=null&&x.hasOwnProperty("display")?x.display:null;n.style.display=h==null||typeof h=="boolean"?"":(""+h).trim()}}catch(L){W(d,d.return,L)}}}else if(a.tag===6){if(t===null){d=a;try{d.stateNode.nodeValue=u?"":d.memoizedProps}catch(L){W(d,d.return,L)}}}else if(a.tag===18){if(t===null){d=a;try{var m=d.stateNode;u?qr(m,!0):qr(d.stateNode,!1)}catch(L){W(d,d.return,L)}}}else if((a.tag!==22&&a.tag!==23||a.memoizedState===null||a===e)&&a.child!==null){a.child.return=a,a=a.child;continue}if(a===e)break e;for(;a.sibling===null;){if(a.return===null||a.return===e)break e;t===a&&(t=null),a=a.return}t===a&&(t=null),a.sibling.return=a.return,a=a.sibling}l&4&&(l=e.updateQueue,l!==null&&(t=l.retryQueue,t!==null&&(l.retryQueue=null,ko(e,t))));break;case 19:Ge(a,e),_e(e),l&4&&(l=e.updateQueue,l!==null&&(e.updateQueue=null,ko(e,l)));break;case 30:break;case 21:break;default:Ge(a,e),_e(e)}}function _e(e){var a=e.flags;if(a&2){try{for(var t,l=e.return;l!==null;){if(Nm(l)){t=l;break}l=l.return}if(t==null)throw Error(I(160));switch(t.tag){case 27:var u=t.stateNode,o=Vn(e);hf(e,o,u);break;case 5:var f=t.stateNode;t.flags&32&&(Rl(f,""),t.flags&=-33);var n=Vn(e);hf(e,n,f);break;case 3:case 4:var d=t.stateNode.containerInfo,r=Vn(e);Rd(e,r,d);break;default:throw Error(I(161))}}catch(s){W(e,e.return,s)}e.flags&=-3}a&4096&&(e.flags&=-4097)}function jm(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var a=e;jm(a),a.tag===5&&a.flags&1024&&a.stateNode.reset(),e=e.sibling}}function Fa(e,a){if(a.subtreeFlags&8772)for(a=a.child;a!==null;)_m(e,a.alternate,a),a=a.sibling}function qt(e){for(e=e.child;e!==null;){var a=e;switch(a.tag){case 0:case 11:case 14:case 15:Tt(4,a,a.return),qt(a);break;case 1:Da(a,a.return);var t=a.stateNode;typeof t.componentWillUnmount=="function"&&Hm(a,a.return,t),qt(a);break;case 27:Tu(a.stateNode);case 26:case 5:Da(a,a.return),qt(a);break;case 22:a.memoizedState===null&&qt(a);break;case 30:qt(a);break;default:qt(a)}e=e.sibling}}function Na(e,a,t){for(t=t&&(a.subtreeFlags&8772)!==0,a=a.child;a!==null;){var l=a.alternate,u=e,o=a,f=o.flags;switch(o.tag){case 0:case 11:case 15:Na(u,o,t),Ku(4,o);break;case 1:if(Na(u,o,t),l=o,u=l.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(r){W(l,l.return,r)}if(l=o,u=l.updateQueue,u!==null){var n=l.stateNode;try{var d=u.shared.hiddenCallbacks;if(d!==null)for(u.shared.hiddenCallbacks=null,u=0;u<d.length;u++)Xc(d[u],n)}catch(r){W(l,l.return,r)}}t&&f&64&&Em(o),vu(o,o.return);break;case 27:Gm(o);case 26:case 5:Na(u,o,t),t&&l===null&&f&4&&Fm(o),vu(o,o.return);break;case 12:Na(u,o,t);break;case 31:Na(u,o,t),t&&f&4&&Xm(u,o);break;case 13:Na(u,o,t),t&&f&4&&Qm(u,o);break;case 22:o.memoizedState===null&&Na(u,o,t),vu(o,o.return);break;case 30:break;default:Na(u,o,t)}a=a.sibling}}function ks(e,a){var t=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(t=e.memoizedState.cachePool.pool),e=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(e=a.memoizedState.cachePool.pool),e!==t&&(e!=null&&e.refCount++,t!=null&&ju(t))}function Rs(e,a){e=null,a.alternate!==null&&(e=a.alternate.memoizedState.cache),a=a.memoizedState.cache,a!==e&&(a.refCount++,e!=null&&ju(e))}function xa(e,a,t,l){if(a.subtreeFlags&10256)for(a=a.child;a!==null;)Zm(e,a,t,l),a=a.sibling}function Zm(e,a,t,l){var u=a.flags;switch(a.tag){case 0:case 11:case 15:xa(e,a,t,l),u&2048&&Ku(9,a);break;case 1:xa(e,a,t,l);break;case 3:xa(e,a,t,l),u&2048&&(e=null,a.alternate!==null&&(e=a.alternate.memoizedState.cache),a=a.memoizedState.cache,a!==e&&(a.refCount++,e!=null&&ju(e)));break;case 12:if(u&2048){xa(e,a,t,l),e=a.stateNode;try{var o=a.memoizedProps,f=o.id,n=o.onPostCommit;typeof n=="function"&&n(f,a.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(d){W(a,a.return,d)}}else xa(e,a,t,l);break;case 31:xa(e,a,t,l);break;case 13:xa(e,a,t,l);break;case 23:break;case 22:o=a.stateNode,f=a.alternate,a.memoizedState!==null?o._visibility&2?xa(e,a,t,l):bu(e,a):o._visibility&2?xa(e,a,t,l):(o._visibility|=2,sl(e,a,t,l,(a.subtreeFlags&10256)!==0||!1)),u&2048&&ks(f,a);break;case 24:xa(e,a,t,l),u&2048&&Rs(a.alternate,a);break;default:xa(e,a,t,l)}}function sl(e,a,t,l,u){for(u=u&&((a.subtreeFlags&10256)!==0||!1),a=a.child;a!==null;){var o=e,f=a,n=t,d=l,r=f.flags;switch(f.tag){case 0:case 11:case 15:sl(o,f,n,d,u),Ku(8,f);break;case 23:break;case 22:var s=f.stateNode;f.memoizedState!==null?s._visibility&2?sl(o,f,n,d,u):bu(o,f):(s._visibility|=2,sl(o,f,n,d,u)),u&&r&2048&&ks(f.alternate,f);break;case 24:sl(o,f,n,d,u),u&&r&2048&&Rs(f.alternate,f);break;default:sl(o,f,n,d,u)}a=a.sibling}}function bu(e,a){if(a.subtreeFlags&10256)for(a=a.child;a!==null;){var t=e,l=a,u=l.flags;switch(l.tag){case 22:bu(t,l),u&2048&&ks(l.alternate,l);break;case 24:bu(t,l),u&2048&&Rs(l.alternate,l);break;default:bu(t,l)}a=a.sibling}}var pu=8192;function dl(e,a,t){if(e.subtreeFlags&pu)for(e=e.child;e!==null;)Km(e,a,t),e=e.sibling}function Km(e,a,t){switch(e.tag){case 26:dl(e,a,t),e.flags&pu&&e.memoizedState!==null&&ux(t,Sa,e.memoizedState,e.memoizedProps);break;case 5:dl(e,a,t);break;case 3:case 4:var l=Sa;Sa=vf(e.stateNode.containerInfo),dl(e,a,t),Sa=l;break;case 22:e.memoizedState===null&&(l=e.alternate,l!==null&&l.memoizedState!==null?(l=pu,pu=16777216,dl(e,a,t),pu=l):dl(e,a,t));break;default:dl(e,a,t)}}function Jm(e){var a=e.alternate;if(a!==null&&(e=a.child,e!==null)){a.child=null;do a=e.sibling,e.sibling=null,e=a;while(e!==null)}}function nu(e){var a=e.deletions;if((e.flags&16)!==0){if(a!==null)for(var t=0;t<a.length;t++){var l=a[t];ve=l,$m(l,e)}Jm(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Wm(e),e=e.sibling}function Wm(e){switch(e.tag){case 0:case 11:case 15:nu(e),e.flags&2048&&Tt(9,e,e.return);break;case 3:nu(e);break;case 12:nu(e);break;case 22:var a=e.stateNode;e.memoizedState!==null&&a._visibility&2&&(e.return===null||e.return.tag!==13)?(a._visibility&=-3,Yo(e)):nu(e);break;default:nu(e)}}function Yo(e){var a=e.deletions;if((e.flags&16)!==0){if(a!==null)for(var t=0;t<a.length;t++){var l=a[t];ve=l,$m(l,e)}Jm(e)}for(e=e.child;e!==null;){switch(a=e,a.tag){case 0:case 11:case 15:Tt(8,a,a.return),Yo(a);break;case 22:t=a.stateNode,t._visibility&2&&(t._visibility&=-3,Yo(a));break;default:Yo(a)}e=e.sibling}}function $m(e,a){for(;ve!==null;){var t=ve;switch(t.tag){case 0:case 11:case 15:Tt(8,t,a);break;case 23:case 22:if(t.memoizedState!==null&&t.memoizedState.cachePool!==null){var l=t.memoizedState.cachePool.pool;l!=null&&l.refCount++}break;case 24:ju(t.memoizedState.cache)}if(l=t.child,l!==null)l.return=t,ve=l;else e:for(t=e;ve!==null;){l=ve;var u=l.sibling,o=l.return;if(Pm(l),l===t){ve=null;break e}if(u!==null){u.return=o,ve=u;break e}ve=o}}}var yg={getCacheForType:function(e){var a=Re(xe),t=a.data.get(e);return t===void 0&&(t=e(),a.data.set(e,t)),t},cacheSignal:function(){return Re(xe).controller.signal}},Ig=typeof WeakMap=="function"?WeakMap:Map,Y=0,te=null,V=null,X=0,J=0,je=null,mt=!1,Xl=!1,zs=!1,$a=0,me=0,Dt=0,Gt=0,Os=0,Je=0,ql=0,Au=null,Ve=null,zd=!1,Ff=0,ep=0,Lf=1/0,gf=null,Ct=null,ye=0,yt=null,El=null,ja=0,Od=0,Ud=null,ap=null,Mu=0,qd=null;function aa(){return(Y&2)!==0&&X!==0?X&-X:q.T!==null?qs():ic()}function tp(){if(Je===0)if((X&536870912)===0||Q){var e=yo;yo<<=1,(yo&3932160)===0&&(yo=262144),Je=e}else Je=536870912;return e=la.current,e!==null&&(e.flags|=32),Je}function Xe(e,a,t){(e===te&&(J===2||J===9)||e.cancelPendingCommit!==null)&&(Hl(e,0),pt(e,X,Je,!1)),Xu(e,t),((Y&2)===0||e!==te)&&(e===te&&((Y&2)===0&&(Gt|=t),me===4&&pt(e,X,Je,!1)),ka(e))}function lp(e,a,t){if((Y&6)!==0)throw Error(I(327));var l=!t&&(a&127)===0&&(a&e.expiredLanes)===0||Vu(e,a),u=l?Ag(e,a):Qn(e,a,!0),o=l;do{if(u===0){Xl&&!l&&pt(e,a,0,!1);break}else{if(t=e.current.alternate,o&&!vg(t)){u=Qn(e,a,!1),o=!1;continue}if(u===2){if(o=a,e.errorRecoveryDisabledLanes&o)var f=0;else f=e.pendingLanes&-536870913,f=f!==0?f:f&536870912?536870912:0;if(f!==0){a=f;e:{var n=e;u=Au;var d=n.current.memoizedState.isDehydrated;if(d&&(Hl(n,f).flags|=256),f=Qn(n,f,!1),f!==2){if(zs&&!d){n.errorRecoveryDisabledLanes|=o,Gt|=o,u=4;break e}o=Ve,Ve=u,o!==null&&(Ve===null?Ve=o:Ve.push.apply(Ve,o))}u=f}if(o=!1,u!==2)continue}}if(u===1){Hl(e,0),pt(e,a,0,!0);break}e:{switch(l=e,o=u,o){case 0:case 1:throw Error(I(345));case 4:if((a&4194048)!==a)break;case 6:pt(l,a,Je,!mt);break e;case 2:Ve=null;break;case 3:case 5:break;default:throw Error(I(329))}if((a&62914560)===a&&(u=Ff+300-We(),10<u)){if(pt(l,a,Je,!mt),Df(l,0,!0)!==0)break e;ja=a,l.timeoutHandle=vp(yr.bind(null,l,t,Ve,gf,zd,a,Je,Gt,ql,mt,o,"Throttled",-0,0),u);break e}yr(l,t,Ve,gf,zd,a,Je,Gt,ql,mt,o,null,-0,0)}}break}while(!0);ka(e)}function yr(e,a,t,l,u,o,f,n,d,r,s,x,h,m){if(e.timeoutHandle=-1,x=a.subtreeFlags,x&8192||(x&16785408)===16785408){x={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Va},Km(a,o,x);var L=(o&62914560)===o?Ff-We():(o&4194048)===o?ep-We():0;if(L=ox(x,L),L!==null){ja=o,e.cancelPendingCommit=L(vr.bind(null,e,a,o,t,l,u,f,n,d,s,x,null,h,m)),pt(e,o,f,!r);return}}vr(e,a,o,t,l,u,f,n,d)}function vg(e){for(var a=e;;){var t=a.tag;if((t===0||t===11||t===15)&&a.flags&16384&&(t=a.updateQueue,t!==null&&(t=t.stores,t!==null)))for(var l=0;l<t.length;l++){var u=t[l],o=u.getSnapshot;u=u.value;try{if(!ta(o(),u))return!1}catch{return!1}}if(t=a.child,a.subtreeFlags&16384&&t!==null)t.return=a,a=t;else{if(a===e)break;for(;a.sibling===null;){if(a.return===null||a.return===e)return!0;a=a.return}a.sibling.return=a.return,a=a.sibling}}return!0}function pt(e,a,t,l){a&=~Os,a&=~Gt,e.suspendedLanes|=a,e.pingedLanes&=~a,l&&(e.warmLanes|=a),l=e.expirationTimes;for(var u=a;0<u;){var o=31-ea(u),f=1<<o;l[o]=-1,u&=~f}t!==0&&nc(e,t,a)}function Nf(){return(Y&6)===0?(Ju(0,!1),!1):!0}function Us(){if(V!==null){if(J===0)var e=V.return;else e=V,Xa=Jt=null,Cs(e),Tl=null,Ou=0,e=V;for(;e!==null;)qm(e.alternate,e),e=e.return;V=null}}function Hl(e,a){var t=e.timeoutHandle;t!==-1&&(e.timeoutHandle=-1,Gg(t)),t=e.cancelPendingCommit,t!==null&&(e.cancelPendingCommit=null,t()),ja=0,Us(),te=e,V=t=Qa(e.current,null),X=a,J=0,je=null,mt=!1,Xl=Vu(e,a),zs=!1,ql=Je=Os=Gt=Dt=me=0,Ve=Au=null,zd=!1,(a&8)!==0&&(a|=a&32);var l=e.entangledLanes;if(l!==0)for(e=e.entanglements,l&=a;0<l;){var u=31-ea(l),o=1<<u;a|=e[u],l&=~o}return $a=a,Rf(),t}function up(e,a){_=null,q.H=qu,a===Vl||a===Of?(a=$i(),J=3):a===ms?(a=$i(),J=4):J=a===ws?8:a!==null&&typeof a=="object"&&typeof a.then=="function"?6:1,je=a,V===null&&(me=1,mf(e,ra(a,e.current)))}function op(){var e=la.current;return e===null?!0:(X&4194048)===X?ma===null:(X&62914560)===X||(X&536870912)!==0?e===ma:!1}function fp(){var e=q.H;return q.H=qu,e===null?qu:e}function np(){var e=q.A;return q.A=yg,e}function xf(){me=4,mt||(X&4194048)!==X&&la.current!==null||(Xl=!0),(Dt&134217727)===0&&(Gt&134217727)===0||te===null||pt(te,X,Je,!1)}function Qn(e,a,t){var l=Y;Y|=2;var u=fp(),o=np();(te!==e||X!==a)&&(gf=null,Hl(e,a)),a=!1;var f=me;e:do try{if(J!==0&&V!==null){var n=V,d=je;switch(J){case 8:Us(),f=6;break e;case 3:case 2:case 9:case 6:la.current===null&&(a=!0);var r=J;if(J=0,je=null,Il(e,n,d,r),t&&Xl){f=0;break e}break;default:r=J,J=0,je=null,Il(e,n,d,r)}}bg(),f=me;break}catch(s){up(e,s)}while(!0);return a&&e.shellSuspendCounter++,Xa=Jt=null,Y=l,q.H=u,q.A=o,V===null&&(te=null,X=0,Rf()),f}function bg(){for(;V!==null;)dp(V)}function Ag(e,a){var t=Y;Y|=2;var l=fp(),u=np();te!==e||X!==a?(gf=null,Lf=We()+500,Hl(e,a)):Xl=Vu(e,a);e:do try{if(J!==0&&V!==null){a=V;var o=je;a:switch(J){case 1:J=0,je=null,Il(e,a,o,1);break;case 2:case 9:if(Wi(o)){J=0,je=null,Ir(a);break}a=function(){J!==2&&J!==9||te!==e||(J=7),ka(e)},o.then(a,a);break e;case 3:J=7;break e;case 4:J=5;break e;case 7:Wi(o)?(J=0,je=null,Ir(a)):(J=0,je=null,Il(e,a,o,7));break;case 5:var f=null;switch(V.tag){case 26:f=V.memoizedState;case 5:case 27:var n=V;if(f?Dp(f):n.stateNode.complete){J=0,je=null;var d=n.sibling;if(d!==null)V=d;else{var r=n.return;r!==null?(V=r,Gf(r)):V=null}break a}}J=0,je=null,Il(e,a,o,5);break;case 6:J=0,je=null,Il(e,a,o,6);break;case 8:Us(),me=6;break e;default:throw Error(I(462))}}Mg();break}catch(s){up(e,s)}while(!0);return Xa=Jt=null,q.H=l,q.A=u,Y=t,V!==null?0:(te=null,X=0,Rf(),me)}function Mg(){for(;V!==null&&!Zh();)dp(V)}function dp(e){var a=Um(e.alternate,e,$a);e.memoizedProps=e.pendingProps,a===null?Gf(e):V=a}function Ir(e){var a=e,t=a.alternate;switch(a.tag){case 15:case 0:a=hr(t,a,a.pendingProps,a.type,void 0,X);break;case 11:a=hr(t,a,a.pendingProps,a.type.render,a.ref,X);break;case 5:Cs(a);default:qm(t,a),a=V=qc(a,$a),a=Um(t,a,$a)}e.memoizedProps=e.pendingProps,a===null?Gf(e):V=a}function Il(e,a,t,l){Xa=Jt=null,Cs(a),Tl=null,Ou=0;var u=a.return;try{if(pg(e,u,a,t,X)){me=1,mf(e,ra(t,e.current)),V=null;return}}catch(o){if(u!==null)throw V=u,o;me=1,mf(e,ra(t,e.current)),V=null;return}a.flags&32768?(Q||l===1?e=!0:Xl||(X&536870912)!==0?e=!1:(mt=e=!0,(l===2||l===9||l===3||l===6)&&(l=la.current,l!==null&&l.tag===13&&(l.flags|=16384))),sp(a,e)):Gf(a)}function Gf(e){var a=e;do{if((a.flags&32768)!==0){sp(a,mt);return}e=a.return;var t=gg(a.alternate,a,$a);if(t!==null){V=t;return}if(a=a.sibling,a!==null){V=a;return}V=a=e}while(a!==null);me===0&&(me=5)}function sp(e,a){do{var t=xg(e.alternate,e);if(t!==null){t.flags&=32767,V=t;return}if(t=e.return,t!==null&&(t.flags|=32768,t.subtreeFlags=0,t.deletions=null),!a&&(e=e.sibling,e!==null)){V=e;return}V=e=t}while(e!==null);me=6,V=null}function vr(e,a,t,l,u,o,f,n,d){e.cancelPendingCommit=null;do _f();while(ye!==0);if((Y&6)!==0)throw Error(I(327));if(a!==null){if(a===e.current)throw Error(I(177));if(o=a.lanes|a.childLanes,o|=fs,oL(e,t,o,f,n,d),e===te&&(V=te=null,X=0),El=a,yt=e,ja=t,Od=o,Ud=u,ap=l,(a.subtreeFlags&10256)!==0||(a.flags&10256)!==0?(e.callbackNode=null,e.callbackPriority=0,Bg(af,function(){return pp(),null})):(e.callbackNode=null,e.callbackPriority=0),l=(a.flags&13878)!==0,(a.subtreeFlags&13878)!==0||l){l=q.T,q.T=null,u=j.p,j.p=2,f=Y,Y|=4;try{Sg(e,a,t)}finally{Y=f,j.p=u,q.T=l}}ye=1,ip(),rp(),cp()}}function ip(){if(ye===1){ye=0;var e=yt,a=El,t=(a.flags&13878)!==0;if((a.subtreeFlags&13878)!==0||t){t=q.T,q.T=null;var l=j.p;j.p=2;var u=Y;Y|=4;try{Ym(a,e);var o=Nd,f=Dc(e.containerInfo),n=o.focusedElem,d=o.selectionRange;if(f!==n&&n&&n.ownerDocument&&Tc(n.ownerDocument.documentElement,n)){if(d!==null&&os(n)){var r=d.start,s=d.end;if(s===void 0&&(s=r),"selectionStart"in n)n.selectionStart=r,n.selectionEnd=Math.min(s,n.value.length);else{var x=n.ownerDocument||document,h=x&&x.defaultView||window;if(h.getSelection){var m=h.getSelection(),L=n.textContent.length,w=Math.min(d.start,L),B=d.end===void 0?w:Math.min(d.end,L);!m.extend&&w>B&&(f=B,B=w,w=f);var p=Xi(n,w),i=Xi(n,B);if(p&&i&&(m.rangeCount!==1||m.anchorNode!==p.node||m.anchorOffset!==p.offset||m.focusNode!==i.node||m.focusOffset!==i.offset)){var c=x.createRange();c.setStart(p.node,p.offset),m.removeAllRanges(),w>B?(m.addRange(c),m.extend(i.node,i.offset)):(c.setEnd(i.node,i.offset),m.addRange(c))}}}}for(x=[],m=n;m=m.parentNode;)m.nodeType===1&&x.push({element:m,left:m.scrollLeft,top:m.scrollTop});for(typeof n.focus=="function"&&n.focus(),n=0;n<x.length;n++){var g=x[n];g.element.scrollLeft=g.left,g.element.scrollTop=g.top}}Mf=!!Fd,Nd=Fd=null}finally{Y=u,j.p=l,q.T=t}}e.current=a,ye=2}}function rp(){if(ye===2){ye=0;var e=yt,a=El,t=(a.flags&8772)!==0;if((a.subtreeFlags&8772)!==0||t){t=q.T,q.T=null;var l=j.p;j.p=2;var u=Y;Y|=4;try{_m(e,a.alternate,a)}finally{Y=u,j.p=l,q.T=t}}ye=3}}function cp(){if(ye===4||ye===3){ye=0,Kh();var e=yt,a=El,t=ja,l=ap;(a.subtreeFlags&10256)!==0||(a.flags&10256)!==0?ye=5:(ye=0,El=yt=null,mp(e,e.pendingLanes));var u=e.pendingLanes;if(u===0&&(Ct=null),Wd(t),a=a.stateNode,$e&&typeof $e.onCommitFiberRoot=="function")try{$e.onCommitFiberRoot(Pu,a,void 0,(a.current.flags&128)===128)}catch{}if(l!==null){a=q.T,u=j.p,j.p=2,q.T=null;try{for(var o=e.onRecoverableError,f=0;f<l.length;f++){var n=l[f];o(n.value,{componentStack:n.stack})}}finally{q.T=a,j.p=u}}(ja&3)!==0&&_f(),ka(e),u=e.pendingLanes,(t&261930)!==0&&(u&42)!==0?e===qd?Mu++:(Mu=0,qd=e):Mu=0,Ju(0,!1)}}function mp(e,a){(e.pooledCacheLanes&=a)===0&&(a=e.pooledCache,a!=null&&(e.pooledCache=null,ju(a)))}function _f(){return ip(),rp(),cp(),pp()}function pp(){if(ye!==5)return!1;var e=yt,a=Od;Od=0;var t=Wd(ja),l=q.T,u=j.p;try{j.p=32>t?32:t,q.T=null,t=Ud,Ud=null;var o=yt,f=ja;if(ye=0,El=yt=null,ja=0,(Y&6)!==0)throw Error(I(331));var n=Y;if(Y|=4,Wm(o.current),Zm(o,o.current,f,t),Y=n,Ju(0,!1),$e&&typeof $e.onPostCommitFiberRoot=="function")try{$e.onPostCommitFiberRoot(Pu,o)}catch{}return!0}finally{j.p=u,q.T=l,mp(e,a)}}function br(e,a,t){a=ra(t,a),a=wd(e.stateNode,a,2),e=St(e,a,2),e!==null&&(Xu(e,2),ka(e))}function W(e,a,t){if(e.tag===3)br(e,e,t);else for(;a!==null;){if(a.tag===3){br(a,e,t);break}else if(a.tag===1){var l=a.stateNode;if(typeof a.type.getDerivedStateFromError=="function"||typeof l.componentDidCatch=="function"&&(Ct===null||!Ct.has(l))){e=ra(t,e),t=wm(2),l=St(a,t,2),l!==null&&(Bm(t,l,a,e),Xu(l,2),ka(l));break}}a=a.return}}function Yn(e,a,t){var l=e.pingCache;if(l===null){l=e.pingCache=new Ig;var u=new Set;l.set(a,u)}else u=l.get(a),u===void 0&&(u=new Set,l.set(a,u));u.has(t)||(zs=!0,u.add(t),e=Tg.bind(null,e,a,t),a.then(e,e))}function Tg(e,a,t){var l=e.pingCache;l!==null&&l.delete(a),e.pingedLanes|=e.suspendedLanes&t,e.warmLanes&=~t,te===e&&(X&t)===t&&(me===4||me===3&&(X&62914560)===X&&300>We()-Ff?(Y&2)===0&&Hl(e,0):Os|=t,ql===X&&(ql=0)),ka(e)}function hp(e,a){a===0&&(a=fc()),e=Kt(e,a),e!==null&&(Xu(e,a),ka(e))}function Dg(e){var a=e.memoizedState,t=0;a!==null&&(t=a.retryLane),hp(e,t)}function wg(e,a){var t=0;switch(e.tag){case 31:case 13:var l=e.stateNode,u=e.memoizedState;u!==null&&(t=u.retryLane);break;case 19:l=e.stateNode;break;case 22:l=e.stateNode._retryCache;break;default:throw Error(I(314))}l!==null&&l.delete(a),hp(e,t)}function Bg(e,a){return Kd(e,a)}var Sf=null,il=null,Ed=!1,Cf=!1,jn=!1,ht=0;function ka(e){e!==il&&e.next===null&&(il===null?Sf=il=e:il=il.next=e),Cf=!0,Ed||(Ed=!0,Rg())}function Ju(e,a){if(!jn&&Cf){jn=!0;do for(var t=!1,l=Sf;l!==null;){if(!a)if(e!==0){var u=l.pendingLanes;if(u===0)var o=0;else{var f=l.suspendedLanes,n=l.pingedLanes;o=(1<<31-ea(42|e)+1)-1,o&=u&~(f&~n),o=o&201326741?o&201326741|1:o?o|2:0}o!==0&&(t=!0,Ar(l,o))}else o=X,o=Df(l,l===te?o:0,l.cancelPendingCommit!==null||l.timeoutHandle!==-1),(o&3)===0||Vu(l,o)||(t=!0,Ar(l,o));l=l.next}while(t);jn=!1}}function kg(){Lp()}function Lp(){Cf=Ed=!1;var e=0;ht!==0&&Ng()&&(e=ht);for(var a=We(),t=null,l=Sf;l!==null;){var u=l.next,o=gp(l,a);o===0?(l.next=null,t===null?Sf=u:t.next=u,u===null&&(il=t)):(t=l,(e!==0||(o&3)!==0)&&(Cf=!0)),l=u}ye!==0&&ye!==5||Ju(e,!1),ht!==0&&(ht=0)}function gp(e,a){for(var t=e.suspendedLanes,l=e.pingedLanes,u=e.expirationTimes,o=e.pendingLanes&-62914561;0<o;){var f=31-ea(o),n=1<<f,d=u[f];d===-1?((n&t)===0||(n&l)!==0)&&(u[f]=uL(n,a)):d<=a&&(e.expiredLanes|=n),o&=~n}if(a=te,t=X,t=Df(e,e===a?t:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),l=e.callbackNode,t===0||e===a&&(J===2||J===9)||e.cancelPendingCommit!==null)return l!==null&&l!==null&&vn(l),e.callbackNode=null,e.callbackPriority=0;if((t&3)===0||Vu(e,t)){if(a=t&-t,a===e.callbackPriority)return a;switch(l!==null&&vn(l),Wd(t)){case 2:case 8:t=uc;break;case 32:t=af;break;case 268435456:t=oc;break;default:t=af}return l=xp.bind(null,e),t=Kd(t,l),e.callbackPriority=a,e.callbackNode=t,a}return l!==null&&l!==null&&vn(l),e.callbackPriority=2,e.callbackNode=null,2}function xp(e,a){if(ye!==0&&ye!==5)return e.callbackNode=null,e.callbackPriority=0,null;var t=e.callbackNode;if(_f()&&e.callbackNode!==t)return null;var l=X;return l=Df(e,e===te?l:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),l===0?null:(lp(e,l,a),gp(e,We()),e.callbackNode!=null&&e.callbackNode===t?xp.bind(null,e):null)}function Ar(e,a){if(_f())return null;lp(e,a,!0)}function Rg(){_g(function(){(Y&6)!==0?Kd(lc,kg):Lp()})}function qs(){if(ht===0){var e=zl;e===0&&(e=Co,Co<<=1,(Co&261888)===0&&(Co=256)),ht=e}return ht}function Mr(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:Ho(""+e)}function Tr(e,a){var t=a.ownerDocument.createElement("input");return t.name=a.name,t.value=a.value,e.id&&t.setAttribute("form",e.id),a.parentNode.insertBefore(t,a),e=new FormData(e),t.parentNode.removeChild(t),e}function zg(e,a,t,l,u){if(a==="submit"&&t&&t.stateNode===u){var o=Mr((u[Qe]||null).action),f=l.submitter;f&&(a=(a=f[Qe]||null)?Mr(a.formAction):f.getAttribute("formAction"),a!==null&&(o=a,f=null));var n=new wf("action","action",null,l,u);e.push({event:n,listeners:[{instance:null,listener:function(){if(l.defaultPrevented){if(ht!==0){var d=f?Tr(u,f):new FormData(u);Td(t,{pending:!0,data:d,method:u.method,action:o},null,d)}}else typeof o=="function"&&(n.preventDefault(),d=f?Tr(u,f):new FormData(u),Td(t,{pending:!0,data:d,method:u.method,action:o},o,d))},currentTarget:u}]})}}for(Ro=0;Ro<hd.length;Ro++)zo=hd[Ro],Dr=zo.toLowerCase(),wr=zo[0].toUpperCase()+zo.slice(1),Ca(Dr,"on"+wr);var zo,Dr,wr,Ro;Ca(Bc,"onAnimationEnd");Ca(kc,"onAnimationIteration");Ca(Rc,"onAnimationStart");Ca("dblclick","onDoubleClick");Ca("focusin","onFocus");Ca("focusout","onBlur");Ca(JL,"onTransitionRun");Ca(WL,"onTransitionStart");Ca($L,"onTransitionCancel");Ca(zc,"onTransitionEnd");kl("onMouseEnter",["mouseout","mouseover"]);kl("onMouseLeave",["mouseout","mouseover"]);kl("onPointerEnter",["pointerout","pointerover"]);kl("onPointerLeave",["pointerout","pointerover"]);Yt("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Yt("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Yt("onBeforeInput",["compositionend","keypress","textInput","paste"]);Yt("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Yt("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Yt("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Eu="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Og=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Eu));function Sp(e,a){a=(a&4)!==0;for(var t=0;t<e.length;t++){var l=e[t],u=l.event;l=l.listeners;e:{var o=void 0;if(a)for(var f=l.length-1;0<=f;f--){var n=l[f],d=n.instance,r=n.currentTarget;if(n=n.listener,d!==o&&u.isPropagationStopped())break e;o=n,u.currentTarget=r;try{o(u)}catch(s){lf(s)}u.currentTarget=null,o=d}else for(f=0;f<l.length;f++){if(n=l[f],d=n.instance,r=n.currentTarget,n=n.listener,d!==o&&u.isPropagationStopped())break e;o=n,u.currentTarget=r;try{o(u)}catch(s){lf(s)}u.currentTarget=null,o=d}}}}function P(e,a){var t=a[nd];t===void 0&&(t=a[nd]=new Set);var l=e+"__bubble";t.has(l)||(Cp(a,e,2,!1),t.add(l))}function Zn(e,a,t){var l=0;a&&(l|=4),Cp(t,e,l,a)}var Oo="_reactListening"+Math.random().toString(36).slice(2);function Es(e){if(!e[Oo]){e[Oo]=!0,rc.forEach(function(t){t!=="selectionchange"&&(Og.has(t)||Zn(t,!1,e),Zn(t,!0,e))});var a=e.nodeType===9?e:e.ownerDocument;a===null||a[Oo]||(a[Oo]=!0,Zn("selectionchange",!1,a))}}function Cp(e,a,t,l){switch(zp(a)){case 2:var u=dx;break;case 8:u=sx;break;default:u=Gs}t=u.bind(null,a,t,e),u=void 0,!cd||a!=="touchstart"&&a!=="touchmove"&&a!=="wheel"||(u=!0),l?u!==void 0?e.addEventListener(a,t,{capture:!0,passive:u}):e.addEventListener(a,t,!0):u!==void 0?e.addEventListener(a,t,{passive:u}):e.addEventListener(a,t,!1)}function Kn(e,a,t,l,u){var o=l;if((a&1)===0&&(a&2)===0&&l!==null)e:for(;;){if(l===null)return;var f=l.tag;if(f===3||f===4){var n=l.stateNode.containerInfo;if(n===u)break;if(f===4)for(f=l.return;f!==null;){var d=f.tag;if((d===3||d===4)&&f.stateNode.containerInfo===u)return;f=f.return}for(;n!==null;){if(f=ml(n),f===null)return;if(d=f.tag,d===5||d===6||d===26||d===27){l=o=f;continue e}n=n.parentNode}}l=l.return}Sc(function(){var r=o,s=as(t),x=[];e:{var h=Oc.get(e);if(h!==void 0){var m=wf,L=e;switch(e){case"keypress":if(No(t)===0)break e;case"keydown":case"keyup":m=wL;break;case"focusin":L="focus",m=Dn;break;case"focusout":L="blur",m=Dn;break;case"beforeblur":case"afterblur":m=Dn;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":m=qi;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":m=gL;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":m=RL;break;case Bc:case kc:case Rc:m=CL;break;case zc:m=OL;break;case"scroll":case"scrollend":m=hL;break;case"wheel":m=qL;break;case"copy":case"cut":case"paste":m=IL;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":m=Hi;break;case"toggle":case"beforetoggle":m=HL}var w=(a&4)!==0,B=!w&&(e==="scroll"||e==="scrollend"),p=w?h!==null?h+"Capture":null:h;w=[];for(var i=r,c;i!==null;){var g=i;if(c=g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||c===null||p===null||(g=wu(i,p),g!=null&&w.push(Hu(i,g,c))),B)break;i=i.return}0<w.length&&(h=new m(h,L,null,t,s),x.push({event:h,listeners:w}))}}if((a&7)===0){e:{if(h=e==="mouseover"||e==="pointerover",m=e==="mouseout"||e==="pointerout",h&&t!==rd&&(L=t.relatedTarget||t.fromElement)&&(ml(L)||L[Gl]))break e;if((m||h)&&(h=s.window===s?s:(h=s.ownerDocument)?h.defaultView||h.parentWindow:window,m?(L=t.relatedTarget||t.toElement,m=r,L=L?ml(L):null,L!==null&&(B=_u(L),w=L.tag,L!==B||w!==5&&w!==27&&w!==6)&&(L=null)):(m=null,L=r),m!==L)){if(w=qi,g="onMouseLeave",p="onMouseEnter",i="mouse",(e==="pointerout"||e==="pointerover")&&(w=Hi,g="onPointerLeave",p="onPointerEnter",i="pointer"),B=m==null?h:cu(m),c=L==null?h:cu(L),h=new w(g,i+"leave",m,t,s),h.target=B,h.relatedTarget=c,g=null,ml(s)===r&&(w=new w(p,i+"enter",L,t,s),w.target=c,w.relatedTarget=B,g=w),B=g,m&&L)a:{for(w=Ug,p=m,i=L,c=0,g=p;g;g=w(g))c++;g=0;for(var S=i;S;S=w(S))g++;for(;0<c-g;)p=w(p),c--;for(;0<g-c;)i=w(i),g--;for(;c--;){if(p===i||i!==null&&p===i.alternate){w=p;break a}p=w(p),i=w(i)}w=null}else w=null;m!==null&&Br(x,h,m,w,!1),L!==null&&B!==null&&Br(x,B,L,w,!0)}}e:{if(h=r?cu(r):window,m=h.nodeName&&h.nodeName.toLowerCase(),m==="select"||m==="input"&&h.type==="file")var M=_i;else if(Gi(h))if(Ac)M=jL;else{M=QL;var y=XL}else m=h.nodeName,!m||m.toLowerCase()!=="input"||h.type!=="checkbox"&&h.type!=="radio"?r&&es(r.elementType)&&(M=_i):M=YL;if(M&&(M=M(e,r))){bc(x,M,t,s);break e}y&&y(e,h,r),e==="focusout"&&r&&h.type==="number"&&r.memoizedProps.value!=null&&id(h,"number",h.value)}switch(y=r?cu(r):window,e){case"focusin":(Gi(y)||y.contentEditable==="true")&&(Ll=y,md=r,gu=null);break;case"focusout":gu=md=Ll=null;break;case"mousedown":pd=!0;break;case"contextmenu":case"mouseup":case"dragend":pd=!1,Qi(x,t,s);break;case"selectionchange":if(KL)break;case"keydown":case"keyup":Qi(x,t,s)}var D;if(us)e:{switch(e){case"compositionstart":var O="onCompositionStart";break e;case"compositionend":O="onCompositionEnd";break e;case"compositionupdate":O="onCompositionUpdate";break e}O=void 0}else hl?Ic(e,t)&&(O="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(O="onCompositionStart");O&&(yc&&t.locale!=="ko"&&(hl||O!=="onCompositionStart"?O==="onCompositionEnd"&&hl&&(D=Cc()):(ct=s,ts="value"in ct?ct.value:ct.textContent,hl=!0)),y=yf(r,O),0<y.length&&(O=new Ei(O,e,null,t,s),x.push({event:O,listeners:y}),D?O.data=D:(D=vc(t),D!==null&&(O.data=D)))),(D=NL?GL(e,t):_L(e,t))&&(O=yf(r,"onBeforeInput"),0<O.length&&(y=new Ei("onBeforeInput","beforeinput",null,t,s),x.push({event:y,listeners:O}),y.data=D)),zg(x,e,r,t,s)}Sp(x,a)})}function Hu(e,a,t){return{instance:e,listener:a,currentTarget:t}}function yf(e,a){for(var t=a+"Capture",l=[];e!==null;){var u=e,o=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||o===null||(u=wu(e,t),u!=null&&l.unshift(Hu(e,u,o)),u=wu(e,a),u!=null&&l.push(Hu(e,u,o))),e.tag===3)return l;e=e.return}return[]}function Ug(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function Br(e,a,t,l,u){for(var o=a._reactName,f=[];t!==null&&t!==l;){var n=t,d=n.alternate,r=n.stateNode;if(n=n.tag,d!==null&&d===l)break;n!==5&&n!==26&&n!==27||r===null||(d=r,u?(r=wu(t,o),r!=null&&f.unshift(Hu(t,r,d))):u||(r=wu(t,o),r!=null&&f.push(Hu(t,r,d)))),t=t.return}f.length!==0&&e.push({event:a,listeners:f})}var qg=/\\r\\n?/g,Eg=/\\u0000|\\uFFFD/g;function kr(e){return(typeof e=="string"?e:""+e).replace(qg,\`
\`).replace(Eg,"")}function yp(e,a){return a=kr(a),kr(e)===a}function $(e,a,t,l,u,o){switch(t){case"children":typeof l=="string"?a==="body"||a==="textarea"&&l===""||Rl(e,l):(typeof l=="number"||typeof l=="bigint")&&a!=="body"&&Rl(e,""+l);break;case"className":vo(e,"class",l);break;case"tabIndex":vo(e,"tabindex",l);break;case"dir":case"role":case"viewBox":case"width":case"height":vo(e,t,l);break;case"style":xc(e,l,o);break;case"data":if(a!=="object"){vo(e,"data",l);break}case"src":case"href":if(l===""&&(a!=="a"||t!=="href")){e.removeAttribute(t);break}if(l==null||typeof l=="function"||typeof l=="symbol"||typeof l=="boolean"){e.removeAttribute(t);break}l=Ho(""+l),e.setAttribute(t,l);break;case"action":case"formAction":if(typeof l=="function"){e.setAttribute(t,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof o=="function"&&(t==="formAction"?(a!=="input"&&$(e,a,"name",u.name,u,null),$(e,a,"formEncType",u.formEncType,u,null),$(e,a,"formMethod",u.formMethod,u,null),$(e,a,"formTarget",u.formTarget,u,null)):($(e,a,"encType",u.encType,u,null),$(e,a,"method",u.method,u,null),$(e,a,"target",u.target,u,null)));if(l==null||typeof l=="symbol"||typeof l=="boolean"){e.removeAttribute(t);break}l=Ho(""+l),e.setAttribute(t,l);break;case"onClick":l!=null&&(e.onclick=Va);break;case"onScroll":l!=null&&P("scroll",e);break;case"onScrollEnd":l!=null&&P("scrollend",e);break;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!="object"||!("__html"in l))throw Error(I(61));if(t=l.__html,t!=null){if(u.children!=null)throw Error(I(60));e.innerHTML=t}}break;case"multiple":e.multiple=l&&typeof l!="function"&&typeof l!="symbol";break;case"muted":e.muted=l&&typeof l!="function"&&typeof l!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(l==null||typeof l=="function"||typeof l=="boolean"||typeof l=="symbol"){e.removeAttribute("xlink:href");break}t=Ho(""+l),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",t);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":l!=null&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,""+l):e.removeAttribute(t);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":l&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,""):e.removeAttribute(t);break;case"capture":case"download":l===!0?e.setAttribute(t,""):l!==!1&&l!=null&&typeof l!="function"&&typeof l!="symbol"?e.setAttribute(t,l):e.removeAttribute(t);break;case"cols":case"rows":case"size":case"span":l!=null&&typeof l!="function"&&typeof l!="symbol"&&!isNaN(l)&&1<=l?e.setAttribute(t,l):e.removeAttribute(t);break;case"rowSpan":case"start":l==null||typeof l=="function"||typeof l=="symbol"||isNaN(l)?e.removeAttribute(t):e.setAttribute(t,l);break;case"popover":P("beforetoggle",e),P("toggle",e),Eo(e,"popover",l);break;case"xlinkActuate":qa(e,"http://www.w3.org/1999/xlink","xlink:actuate",l);break;case"xlinkArcrole":qa(e,"http://www.w3.org/1999/xlink","xlink:arcrole",l);break;case"xlinkRole":qa(e,"http://www.w3.org/1999/xlink","xlink:role",l);break;case"xlinkShow":qa(e,"http://www.w3.org/1999/xlink","xlink:show",l);break;case"xlinkTitle":qa(e,"http://www.w3.org/1999/xlink","xlink:title",l);break;case"xlinkType":qa(e,"http://www.w3.org/1999/xlink","xlink:type",l);break;case"xmlBase":qa(e,"http://www.w3.org/XML/1998/namespace","xml:base",l);break;case"xmlLang":qa(e,"http://www.w3.org/XML/1998/namespace","xml:lang",l);break;case"xmlSpace":qa(e,"http://www.w3.org/XML/1998/namespace","xml:space",l);break;case"is":Eo(e,"is",l);break;case"innerText":case"textContent":break;default:(!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(t=mL.get(t)||t,Eo(e,t,l))}}function Hd(e,a,t,l,u,o){switch(t){case"style":xc(e,l,o);break;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!="object"||!("__html"in l))throw Error(I(61));if(t=l.__html,t!=null){if(u.children!=null)throw Error(I(60));e.innerHTML=t}}break;case"children":typeof l=="string"?Rl(e,l):(typeof l=="number"||typeof l=="bigint")&&Rl(e,""+l);break;case"onScroll":l!=null&&P("scroll",e);break;case"onScrollEnd":l!=null&&P("scrollend",e);break;case"onClick":l!=null&&(e.onclick=Va);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!cc.hasOwnProperty(t))e:{if(t[0]==="o"&&t[1]==="n"&&(u=t.endsWith("Capture"),a=t.slice(2,u?t.length-7:void 0),o=e[Qe]||null,o=o!=null?o[t]:null,typeof o=="function"&&e.removeEventListener(a,o,u),typeof l=="function")){typeof o!="function"&&o!==null&&(t in e?e[t]=null:e.hasAttribute(t)&&e.removeAttribute(t)),e.addEventListener(a,l,u);break e}t in e?e[t]=l:l===!0?e.setAttribute(t,""):Eo(e,t,l)}}}function ze(e,a,t){switch(a){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":P("error",e),P("load",e);var l=!1,u=!1,o;for(o in t)if(t.hasOwnProperty(o)){var f=t[o];if(f!=null)switch(o){case"src":l=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(I(137,a));default:$(e,a,o,f,t,null)}}u&&$(e,a,"srcSet",t.srcSet,t,null),l&&$(e,a,"src",t.src,t,null);return;case"input":P("invalid",e);var n=o=f=u=null,d=null,r=null;for(l in t)if(t.hasOwnProperty(l)){var s=t[l];if(s!=null)switch(l){case"name":u=s;break;case"type":f=s;break;case"checked":d=s;break;case"defaultChecked":r=s;break;case"value":o=s;break;case"defaultValue":n=s;break;case"children":case"dangerouslySetInnerHTML":if(s!=null)throw Error(I(137,a));break;default:$(e,a,l,s,t,null)}}hc(e,o,n,d,r,f,u,!1);return;case"select":P("invalid",e),l=f=o=null;for(u in t)if(t.hasOwnProperty(u)&&(n=t[u],n!=null))switch(u){case"value":o=n;break;case"defaultValue":f=n;break;case"multiple":l=n;default:$(e,a,u,n,t,null)}a=o,t=f,e.multiple=!!l,a!=null?bl(e,!!l,a,!1):t!=null&&bl(e,!!l,t,!0);return;case"textarea":P("invalid",e),o=u=l=null;for(f in t)if(t.hasOwnProperty(f)&&(n=t[f],n!=null))switch(f){case"value":l=n;break;case"defaultValue":u=n;break;case"children":o=n;break;case"dangerouslySetInnerHTML":if(n!=null)throw Error(I(91));break;default:$(e,a,f,n,t,null)}gc(e,l,u,o);return;case"option":for(d in t)if(t.hasOwnProperty(d)&&(l=t[d],l!=null))switch(d){case"selected":e.selected=l&&typeof l!="function"&&typeof l!="symbol";break;default:$(e,a,d,l,t,null)}return;case"dialog":P("beforetoggle",e),P("toggle",e),P("cancel",e),P("close",e);break;case"iframe":case"object":P("load",e);break;case"video":case"audio":for(l=0;l<Eu.length;l++)P(Eu[l],e);break;case"image":P("error",e),P("load",e);break;case"details":P("toggle",e);break;case"embed":case"source":case"link":P("error",e),P("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(r in t)if(t.hasOwnProperty(r)&&(l=t[r],l!=null))switch(r){case"children":case"dangerouslySetInnerHTML":throw Error(I(137,a));default:$(e,a,r,l,t,null)}return;default:if(es(a)){for(s in t)t.hasOwnProperty(s)&&(l=t[s],l!==void 0&&Hd(e,a,s,l,t,void 0));return}}for(n in t)t.hasOwnProperty(n)&&(l=t[n],l!=null&&$(e,a,n,l,t,null))}function Hg(e,a,t,l){switch(a){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,o=null,f=null,n=null,d=null,r=null,s=null;for(m in t){var x=t[m];if(t.hasOwnProperty(m)&&x!=null)switch(m){case"checked":break;case"value":break;case"defaultValue":d=x;default:l.hasOwnProperty(m)||$(e,a,m,null,l,x)}}for(var h in l){var m=l[h];if(x=t[h],l.hasOwnProperty(h)&&(m!=null||x!=null))switch(h){case"type":o=m;break;case"name":u=m;break;case"checked":r=m;break;case"defaultChecked":s=m;break;case"value":f=m;break;case"defaultValue":n=m;break;case"children":case"dangerouslySetInnerHTML":if(m!=null)throw Error(I(137,a));break;default:m!==x&&$(e,a,h,m,l,x)}}sd(e,f,n,d,r,s,o,u);return;case"select":m=f=n=h=null;for(o in t)if(d=t[o],t.hasOwnProperty(o)&&d!=null)switch(o){case"value":break;case"multiple":m=d;default:l.hasOwnProperty(o)||$(e,a,o,null,l,d)}for(u in l)if(o=l[u],d=t[u],l.hasOwnProperty(u)&&(o!=null||d!=null))switch(u){case"value":h=o;break;case"defaultValue":n=o;break;case"multiple":f=o;default:o!==d&&$(e,a,u,o,l,d)}a=n,t=f,l=m,h!=null?bl(e,!!t,h,!1):!!l!=!!t&&(a!=null?bl(e,!!t,a,!0):bl(e,!!t,t?[]:"",!1));return;case"textarea":m=h=null;for(n in t)if(u=t[n],t.hasOwnProperty(n)&&u!=null&&!l.hasOwnProperty(n))switch(n){case"value":break;case"children":break;default:$(e,a,n,null,l,u)}for(f in l)if(u=l[f],o=t[f],l.hasOwnProperty(f)&&(u!=null||o!=null))switch(f){case"value":h=u;break;case"defaultValue":m=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(I(91));break;default:u!==o&&$(e,a,f,u,l,o)}Lc(e,h,m);return;case"option":for(var L in t)if(h=t[L],t.hasOwnProperty(L)&&h!=null&&!l.hasOwnProperty(L))switch(L){case"selected":e.selected=!1;break;default:$(e,a,L,null,l,h)}for(d in l)if(h=l[d],m=t[d],l.hasOwnProperty(d)&&h!==m&&(h!=null||m!=null))switch(d){case"selected":e.selected=h&&typeof h!="function"&&typeof h!="symbol";break;default:$(e,a,d,h,l,m)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var w in t)h=t[w],t.hasOwnProperty(w)&&h!=null&&!l.hasOwnProperty(w)&&$(e,a,w,null,l,h);for(r in l)if(h=l[r],m=t[r],l.hasOwnProperty(r)&&h!==m&&(h!=null||m!=null))switch(r){case"children":case"dangerouslySetInnerHTML":if(h!=null)throw Error(I(137,a));break;default:$(e,a,r,h,l,m)}return;default:if(es(a)){for(var B in t)h=t[B],t.hasOwnProperty(B)&&h!==void 0&&!l.hasOwnProperty(B)&&Hd(e,a,B,void 0,l,h);for(s in l)h=l[s],m=t[s],!l.hasOwnProperty(s)||h===m||h===void 0&&m===void 0||Hd(e,a,s,h,l,m);return}}for(var p in t)h=t[p],t.hasOwnProperty(p)&&h!=null&&!l.hasOwnProperty(p)&&$(e,a,p,null,l,h);for(x in l)h=l[x],m=t[x],!l.hasOwnProperty(x)||h===m||h==null&&m==null||$(e,a,x,h,l,m)}function Rr(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Fg(){if(typeof performance.getEntriesByType=="function"){for(var e=0,a=0,t=performance.getEntriesByType("resource"),l=0;l<t.length;l++){var u=t[l],o=u.transferSize,f=u.initiatorType,n=u.duration;if(o&&n&&Rr(f)){for(f=0,n=u.responseEnd,l+=1;l<t.length;l++){var d=t[l],r=d.startTime;if(r>n)break;var s=d.transferSize,x=d.initiatorType;s&&Rr(x)&&(d=d.responseEnd,f+=s*(d<n?1:(n-r)/(d-r)))}if(--l,a+=8*(o+f)/(u.duration/1e3),e++,10<e)break}}if(0<e)return a/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var Fd=null,Nd=null;function If(e){return e.nodeType===9?e:e.ownerDocument}function zr(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Ip(e,a){if(e===0)switch(a){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&a==="foreignObject"?0:e}function Gd(e,a){return e==="textarea"||e==="noscript"||typeof a.children=="string"||typeof a.children=="number"||typeof a.children=="bigint"||typeof a.dangerouslySetInnerHTML=="object"&&a.dangerouslySetInnerHTML!==null&&a.dangerouslySetInnerHTML.__html!=null}var Jn=null;function Ng(){var e=window.event;return e&&e.type==="popstate"?e===Jn?!1:(Jn=e,!0):(Jn=null,!1)}var vp=typeof setTimeout=="function"?setTimeout:void 0,Gg=typeof clearTimeout=="function"?clearTimeout:void 0,Or=typeof Promise=="function"?Promise:void 0,_g=typeof queueMicrotask=="function"?queueMicrotask:typeof Or<"u"?function(e){return Or.resolve(null).then(e).catch(Pg)}:vp;function Pg(e){setTimeout(function(){throw e})}function Bt(e){return e==="head"}function Ur(e,a){var t=a,l=0;do{var u=t.nextSibling;if(e.removeChild(t),u&&u.nodeType===8)if(t=u.data,t==="/$"||t==="/&"){if(l===0){e.removeChild(u),Nl(a);return}l--}else if(t==="$"||t==="$?"||t==="$~"||t==="$!"||t==="&")l++;else if(t==="html")Tu(e.ownerDocument.documentElement);else if(t==="head"){t=e.ownerDocument.head,Tu(t);for(var o=t.firstChild;o;){var f=o.nextSibling,n=o.nodeName;o[Qu]||n==="SCRIPT"||n==="STYLE"||n==="LINK"&&o.rel.toLowerCase()==="stylesheet"||t.removeChild(o),o=f}}else t==="body"&&Tu(e.ownerDocument.body);t=u}while(t);Nl(a)}function qr(e,a){var t=e;e=0;do{var l=t.nextSibling;if(t.nodeType===1?a?(t._stashedDisplay=t.style.display,t.style.display="none"):(t.style.display=t._stashedDisplay||"",t.getAttribute("style")===""&&t.removeAttribute("style")):t.nodeType===3&&(a?(t._stashedText=t.nodeValue,t.nodeValue=""):t.nodeValue=t._stashedText||""),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(e===0)break;e--}else t!=="$"&&t!=="$?"&&t!=="$~"&&t!=="$!"||e++;t=l}while(t)}function _d(e){var a=e.firstChild;for(a&&a.nodeType===10&&(a=a.nextSibling);a;){var t=a;switch(a=a.nextSibling,t.nodeName){case"HTML":case"HEAD":case"BODY":_d(t),$d(t);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(t.rel.toLowerCase()==="stylesheet")continue}e.removeChild(t)}}function Vg(e,a,t,l){for(;e.nodeType===1;){var u=t;if(e.nodeName.toLowerCase()!==a.toLowerCase()){if(!l&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(l){if(!e[Qu])switch(a){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(o=e.getAttribute("rel"),o==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(o!==u.rel||e.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||e.getAttribute("title")!==(u.title==null?null:u.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(o=e.getAttribute("src"),(o!==(u.src==null?null:u.src)||e.getAttribute("type")!==(u.type==null?null:u.type)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&o&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(a==="input"&&e.type==="hidden"){var o=u.name==null?null:""+u.name;if(u.type==="hidden"&&e.getAttribute("name")===o)return e}else return e;if(e=pa(e.nextSibling),e===null)break}return null}function Xg(e,a,t){if(a==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t||(e=pa(e.nextSibling),e===null))return null;return e}function bp(e,a){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a||(e=pa(e.nextSibling),e===null))return null;return e}function Pd(e){return e.data==="$?"||e.data==="$~"}function Vd(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function Qg(e,a){var t=e.ownerDocument;if(e.data==="$~")e._reactRetry=a;else if(e.data!=="$?"||t.readyState!=="loading")a();else{var l=function(){a(),t.removeEventListener("DOMContentLoaded",l)};t.addEventListener("DOMContentLoaded",l),e._reactRetry=l}}function pa(e){for(;e!=null;e=e.nextSibling){var a=e.nodeType;if(a===1||a===3)break;if(a===8){if(a=e.data,a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"||a==="F!"||a==="F")break;if(a==="/$"||a==="/&")return null}}return e}var Xd=null;function Er(e){e=e.nextSibling;for(var a=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"||t==="/&"){if(a===0)return pa(e.nextSibling);a--}else t!=="$"&&t!=="$!"&&t!=="$?"&&t!=="$~"&&t!=="&"||a++}e=e.nextSibling}return null}function Hr(e){e=e.previousSibling;for(var a=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"){if(a===0)return e;a--}else t!=="/$"&&t!=="/&"||a++}e=e.previousSibling}return null}function Ap(e,a,t){switch(a=If(t),e){case"html":if(e=a.documentElement,!e)throw Error(I(452));return e;case"head":if(e=a.head,!e)throw Error(I(453));return e;case"body":if(e=a.body,!e)throw Error(I(454));return e;default:throw Error(I(451))}}function Tu(e){for(var a=e.attributes;a.length;)e.removeAttributeNode(a[0]);$d(e)}var ha=new Map,Fr=new Set;function vf(e){return typeof e.getRootNode=="function"?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var et=j.d;j.d={f:Yg,r:jg,D:Zg,C:Kg,L:Jg,m:Wg,X:ex,S:$g,M:ax};function Yg(){var e=et.f(),a=Nf();return e||a}function jg(e){var a=_l(e);a!==null&&a.tag===5&&a.type==="form"?xm(a):et.r(e)}var Ql=typeof document>"u"?null:document;function Mp(e,a,t){var l=Ql;if(l&&typeof a=="string"&&a){var u=ia(a);u='link[rel="'+e+'"][href="'+u+'"]',typeof t=="string"&&(u+='[crossorigin="'+t+'"]'),Fr.has(u)||(Fr.add(u),e={rel:e,crossOrigin:t,href:a},l.querySelector(u)===null&&(a=l.createElement("link"),ze(a,"link",e),be(a),l.head.appendChild(a)))}}function Zg(e){et.D(e),Mp("dns-prefetch",e,null)}function Kg(e,a){et.C(e,a),Mp("preconnect",e,a)}function Jg(e,a,t){et.L(e,a,t);var l=Ql;if(l&&e&&a){var u='link[rel="preload"][as="'+ia(a)+'"]';a==="image"&&t&&t.imageSrcSet?(u+='[imagesrcset="'+ia(t.imageSrcSet)+'"]',typeof t.imageSizes=="string"&&(u+='[imagesizes="'+ia(t.imageSizes)+'"]')):u+='[href="'+ia(e)+'"]';var o=u;switch(a){case"style":o=Fl(e);break;case"script":o=Yl(e)}ha.has(o)||(e=de({rel:"preload",href:a==="image"&&t&&t.imageSrcSet?void 0:e,as:a},t),ha.set(o,e),l.querySelector(u)!==null||a==="style"&&l.querySelector(Wu(o))||a==="script"&&l.querySelector($u(o))||(a=l.createElement("link"),ze(a,"link",e),be(a),l.head.appendChild(a)))}}function Wg(e,a){et.m(e,a);var t=Ql;if(t&&e){var l=a&&typeof a.as=="string"?a.as:"script",u='link[rel="modulepreload"][as="'+ia(l)+'"][href="'+ia(e)+'"]',o=u;switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":o=Yl(e)}if(!ha.has(o)&&(e=de({rel:"modulepreload",href:e},a),ha.set(o,e),t.querySelector(u)===null)){switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(t.querySelector($u(o)))return}l=t.createElement("link"),ze(l,"link",e),be(l),t.head.appendChild(l)}}}function $g(e,a,t){et.S(e,a,t);var l=Ql;if(l&&e){var u=vl(l).hoistableStyles,o=Fl(e);a=a||"default";var f=u.get(o);if(!f){var n={loading:0,preload:null};if(f=l.querySelector(Wu(o)))n.loading=5;else{e=de({rel:"stylesheet",href:e,"data-precedence":a},t),(t=ha.get(o))&&Hs(e,t);var d=f=l.createElement("link");be(d),ze(d,"link",e),d._p=new Promise(function(r,s){d.onload=r,d.onerror=s}),d.addEventListener("load",function(){n.loading|=1}),d.addEventListener("error",function(){n.loading|=2}),n.loading|=4,jo(f,a,l)}f={type:"stylesheet",instance:f,count:1,state:n},u.set(o,f)}}}function ex(e,a){et.X(e,a);var t=Ql;if(t&&e){var l=vl(t).hoistableScripts,u=Yl(e),o=l.get(u);o||(o=t.querySelector($u(u)),o||(e=de({src:e,async:!0},a),(a=ha.get(u))&&Fs(e,a),o=t.createElement("script"),be(o),ze(o,"link",e),t.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},l.set(u,o))}}function ax(e,a){et.M(e,a);var t=Ql;if(t&&e){var l=vl(t).hoistableScripts,u=Yl(e),o=l.get(u);o||(o=t.querySelector($u(u)),o||(e=de({src:e,async:!0,type:"module"},a),(a=ha.get(u))&&Fs(e,a),o=t.createElement("script"),be(o),ze(o,"link",e),t.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},l.set(u,o))}}function Nr(e,a,t,l){var u=(u=Lt.current)?vf(u):null;if(!u)throw Error(I(446));switch(e){case"meta":case"title":return null;case"style":return typeof t.precedence=="string"&&typeof t.href=="string"?(a=Fl(t.href),t=vl(u).hoistableStyles,l=t.get(a),l||(l={type:"style",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};case"link":if(t.rel==="stylesheet"&&typeof t.href=="string"&&typeof t.precedence=="string"){e=Fl(t.href);var o=vl(u).hoistableStyles,f=o.get(e);if(f||(u=u.ownerDocument||u,f={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},o.set(e,f),(o=u.querySelector(Wu(e)))&&!o._p&&(f.instance=o,f.state.loading=5),ha.has(e)||(t={rel:"preload",as:"style",href:t.href,crossOrigin:t.crossOrigin,integrity:t.integrity,media:t.media,hrefLang:t.hrefLang,referrerPolicy:t.referrerPolicy},ha.set(e,t),o||tx(u,e,t,f.state))),a&&l===null)throw Error(I(528,""));return f}if(a&&l!==null)throw Error(I(529,""));return null;case"script":return a=t.async,t=t.src,typeof t=="string"&&a&&typeof a!="function"&&typeof a!="symbol"?(a=Yl(t),t=vl(u).hoistableScripts,l=t.get(a),l||(l={type:"script",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};default:throw Error(I(444,e))}}function Fl(e){return'href="'+ia(e)+'"'}function Wu(e){return'link[rel="stylesheet"]['+e+"]"}function Tp(e){return de({},e,{"data-precedence":e.precedence,precedence:null})}function tx(e,a,t,l){e.querySelector('link[rel="preload"][as="style"]['+a+"]")?l.loading=1:(a=e.createElement("link"),l.preload=a,a.addEventListener("load",function(){return l.loading|=1}),a.addEventListener("error",function(){return l.loading|=2}),ze(a,"link",t),be(a),e.head.appendChild(a))}function Yl(e){return'[src="'+ia(e)+'"]'}function $u(e){return"script[async]"+e}function Gr(e,a,t){if(a.count++,a.instance===null)switch(a.type){case"style":var l=e.querySelector('style[data-href~="'+ia(t.href)+'"]');if(l)return a.instance=l,be(l),l;var u=de({},t,{"data-href":t.href,"data-precedence":t.precedence,href:null,precedence:null});return l=(e.ownerDocument||e).createElement("style"),be(l),ze(l,"style",u),jo(l,t.precedence,e),a.instance=l;case"stylesheet":u=Fl(t.href);var o=e.querySelector(Wu(u));if(o)return a.state.loading|=4,a.instance=o,be(o),o;l=Tp(t),(u=ha.get(u))&&Hs(l,u),o=(e.ownerDocument||e).createElement("link"),be(o);var f=o;return f._p=new Promise(function(n,d){f.onload=n,f.onerror=d}),ze(o,"link",l),a.state.loading|=4,jo(o,t.precedence,e),a.instance=o;case"script":return o=Yl(t.src),(u=e.querySelector($u(o)))?(a.instance=u,be(u),u):(l=t,(u=ha.get(o))&&(l=de({},t),Fs(l,u)),e=e.ownerDocument||e,u=e.createElement("script"),be(u),ze(u,"link",l),e.head.appendChild(u),a.instance=u);case"void":return null;default:throw Error(I(443,a.type))}else a.type==="stylesheet"&&(a.state.loading&4)===0&&(l=a.instance,a.state.loading|=4,jo(l,t.precedence,e));return a.instance}function jo(e,a,t){for(var l=t.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=l.length?l[l.length-1]:null,o=u,f=0;f<l.length;f++){var n=l[f];if(n.dataset.precedence===a)o=n;else if(o!==u)break}o?o.parentNode.insertBefore(e,o.nextSibling):(a=t.nodeType===9?t.head:t,a.insertBefore(e,a.firstChild))}function Hs(e,a){e.crossOrigin==null&&(e.crossOrigin=a.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=a.referrerPolicy),e.title==null&&(e.title=a.title)}function Fs(e,a){e.crossOrigin==null&&(e.crossOrigin=a.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=a.referrerPolicy),e.integrity==null&&(e.integrity=a.integrity)}var Zo=null;function _r(e,a,t){if(Zo===null){var l=new Map,u=Zo=new Map;u.set(t,l)}else u=Zo,l=u.get(t),l||(l=new Map,u.set(t,l));if(l.has(e))return l;for(l.set(e,null),t=t.getElementsByTagName(e),u=0;u<t.length;u++){var o=t[u];if(!(o[Qu]||o[Be]||e==="link"&&o.getAttribute("rel")==="stylesheet")&&o.namespaceURI!=="http://www.w3.org/2000/svg"){var f=o.getAttribute(a)||"";f=e+f;var n=l.get(f);n?n.push(o):l.set(f,[o])}}return l}function Pr(e,a,t){e=e.ownerDocument||e,e.head.insertBefore(t,a==="title"?e.querySelector("head > title"):null)}function lx(e,a,t){if(t===1||a.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof a.precedence!="string"||typeof a.href!="string"||a.href==="")break;return!0;case"link":if(typeof a.rel!="string"||typeof a.href!="string"||a.href===""||a.onLoad||a.onError)break;switch(a.rel){case"stylesheet":return e=a.disabled,typeof a.precedence=="string"&&e==null;default:return!0}case"script":if(a.async&&typeof a.async!="function"&&typeof a.async!="symbol"&&!a.onLoad&&!a.onError&&a.src&&typeof a.src=="string")return!0}return!1}function Dp(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function ux(e,a,t,l){if(t.type==="stylesheet"&&(typeof l.media!="string"||matchMedia(l.media).matches!==!1)&&(t.state.loading&4)===0){if(t.instance===null){var u=Fl(l.href),o=a.querySelector(Wu(u));if(o){a=o._p,a!==null&&typeof a=="object"&&typeof a.then=="function"&&(e.count++,e=bf.bind(e),a.then(e,e)),t.state.loading|=4,t.instance=o,be(o);return}o=a.ownerDocument||a,l=Tp(l),(u=ha.get(u))&&Hs(l,u),o=o.createElement("link"),be(o);var f=o;f._p=new Promise(function(n,d){f.onload=n,f.onerror=d}),ze(o,"link",l),t.instance=o}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(t,a),(a=t.state.preload)&&(t.state.loading&3)===0&&(e.count++,t=bf.bind(e),a.addEventListener("load",t),a.addEventListener("error",t))}}var Wn=0;function ox(e,a){return e.stylesheets&&e.count===0&&Ko(e,e.stylesheets),0<e.count||0<e.imgCount?function(t){var l=setTimeout(function(){if(e.stylesheets&&Ko(e,e.stylesheets),e.unsuspend){var o=e.unsuspend;e.unsuspend=null,o()}},6e4+a);0<e.imgBytes&&Wn===0&&(Wn=62500*Fg());var u=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Ko(e,e.stylesheets),e.unsuspend)){var o=e.unsuspend;e.unsuspend=null,o()}},(e.imgBytes>Wn?50:800)+a);return e.unsuspend=t,function(){e.unsuspend=null,clearTimeout(l),clearTimeout(u)}}:null}function bf(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)Ko(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var Af=null;function Ko(e,a){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Af=new Map,a.forEach(fx,e),Af=null,bf.call(e))}function fx(e,a){if(!(a.state.loading&4)){var t=Af.get(e);if(t)var l=t.get(null);else{t=new Map,Af.set(e,t);for(var u=e.querySelectorAll("link[data-precedence],style[data-precedence]"),o=0;o<u.length;o++){var f=u[o];(f.nodeName==="LINK"||f.getAttribute("media")!=="not all")&&(t.set(f.dataset.precedence,f),l=f)}l&&t.set(null,l)}u=a.instance,f=u.getAttribute("data-precedence"),o=t.get(f)||l,o===l&&t.set(null,u),t.set(f,u),this.count++,l=bf.bind(this),u.addEventListener("load",l),u.addEventListener("error",l),o?o.parentNode.insertBefore(u,o.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(u,e.firstChild)),a.state.loading|=4}}var Fu={$$typeof:Pa,Provider:null,Consumer:null,_currentValue:Et,_currentValue2:Et,_threadCount:0};function nx(e,a,t,l,u,o,f,n,d){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=bn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=bn(0),this.hiddenUpdates=bn(null),this.identifierPrefix=l,this.onUncaughtError=u,this.onCaughtError=o,this.onRecoverableError=f,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=d,this.incompleteTransitions=new Map}function wp(e,a,t,l,u,o,f,n,d,r,s,x){return e=new nx(e,a,t,f,d,r,s,x,n),a=1,o===!0&&(a|=24),o=Ke(3,null,null,a),e.current=o,o.stateNode=e,a=rs(),a.refCount++,e.pooledCache=a,a.refCount++,o.memoizedState={element:l,isDehydrated:t,cache:a},ps(o),e}function Bp(e){return e?(e=Sl,e):Sl}function kp(e,a,t,l,u,o){u=Bp(u),l.context===null?l.context=u:l.pendingContext=u,l=xt(a),l.payload={element:t},o=o===void 0?null:o,o!==null&&(l.callback=o),t=St(e,l,a),t!==null&&(Xe(t,e,a),Su(t,e,a))}function Vr(e,a){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<a?t:a}}function Ns(e,a){Vr(e,a),(e=e.alternate)&&Vr(e,a)}function Rp(e){if(e.tag===13||e.tag===31){var a=Kt(e,67108864);a!==null&&Xe(a,e,67108864),Ns(e,67108864)}}function Xr(e){if(e.tag===13||e.tag===31){var a=aa();a=Jd(a);var t=Kt(e,a);t!==null&&Xe(t,e,a),Ns(e,a)}}var Mf=!0;function dx(e,a,t,l){var u=q.T;q.T=null;var o=j.p;try{j.p=2,Gs(e,a,t,l)}finally{j.p=o,q.T=u}}function sx(e,a,t,l){var u=q.T;q.T=null;var o=j.p;try{j.p=8,Gs(e,a,t,l)}finally{j.p=o,q.T=u}}function Gs(e,a,t,l){if(Mf){var u=Qd(l);if(u===null)Kn(e,a,l,Tf,t),Qr(e,l);else if(rx(u,e,a,t,l))l.stopPropagation();else if(Qr(e,l),a&4&&-1<ix.indexOf(e)){for(;u!==null;){var o=_l(u);if(o!==null)switch(o.tag){case 3:if(o=o.stateNode,o.current.memoizedState.isDehydrated){var f=Ot(o.pendingLanes);if(f!==0){var n=o;for(n.pendingLanes|=2,n.entangledLanes|=2;f;){var d=1<<31-ea(f);n.entanglements[1]|=d,f&=~d}ka(o),(Y&6)===0&&(Lf=We()+500,Ju(0,!1))}}break;case 31:case 13:n=Kt(o,2),n!==null&&Xe(n,o,2),Nf(),Ns(o,2)}if(o=Qd(l),o===null&&Kn(e,a,l,Tf,t),o===u)break;u=o}u!==null&&l.stopPropagation()}else Kn(e,a,l,null,t)}}function Qd(e){return e=as(e),_s(e)}var Tf=null;function _s(e){if(Tf=null,e=ml(e),e!==null){var a=_u(e);if(a===null)e=null;else{var t=a.tag;if(t===13){if(e=Wr(a),e!==null)return e;e=null}else if(t===31){if(e=$r(a),e!==null)return e;e=null}else if(t===3){if(a.stateNode.current.memoizedState.isDehydrated)return a.tag===3?a.stateNode.containerInfo:null;e=null}else a!==e&&(e=null)}}return Tf=e,null}function zp(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(Jh()){case lc:return 2;case uc:return 8;case af:case Wh:return 32;case oc:return 268435456;default:return 32}default:return 32}}var Yd=!1,It=null,vt=null,bt=null,Nu=new Map,Gu=new Map,it=[],ix="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Qr(e,a){switch(e){case"focusin":case"focusout":It=null;break;case"dragenter":case"dragleave":vt=null;break;case"mouseover":case"mouseout":bt=null;break;case"pointerover":case"pointerout":Nu.delete(a.pointerId);break;case"gotpointercapture":case"lostpointercapture":Gu.delete(a.pointerId)}}function du(e,a,t,l,u,o){return e===null||e.nativeEvent!==o?(e={blockedOn:a,domEventName:t,eventSystemFlags:l,nativeEvent:o,targetContainers:[u]},a!==null&&(a=_l(a),a!==null&&Rp(a)),e):(e.eventSystemFlags|=l,a=e.targetContainers,u!==null&&a.indexOf(u)===-1&&a.push(u),e)}function rx(e,a,t,l,u){switch(a){case"focusin":return It=du(It,e,a,t,l,u),!0;case"dragenter":return vt=du(vt,e,a,t,l,u),!0;case"mouseover":return bt=du(bt,e,a,t,l,u),!0;case"pointerover":var o=u.pointerId;return Nu.set(o,du(Nu.get(o)||null,e,a,t,l,u)),!0;case"gotpointercapture":return o=u.pointerId,Gu.set(o,du(Gu.get(o)||null,e,a,t,l,u)),!0}return!1}function Op(e){var a=ml(e.target);if(a!==null){var t=_u(a);if(t!==null){if(a=t.tag,a===13){if(a=Wr(t),a!==null){e.blockedOn=a,wi(e.priority,function(){Xr(t)});return}}else if(a===31){if(a=$r(t),a!==null){e.blockedOn=a,wi(e.priority,function(){Xr(t)});return}}else if(a===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Jo(e){if(e.blockedOn!==null)return!1;for(var a=e.targetContainers;0<a.length;){var t=Qd(e.nativeEvent);if(t===null){t=e.nativeEvent;var l=new t.constructor(t.type,t);rd=l,t.target.dispatchEvent(l),rd=null}else return a=_l(t),a!==null&&Rp(a),e.blockedOn=t,!1;a.shift()}return!0}function Yr(e,a,t){Jo(e)&&t.delete(a)}function cx(){Yd=!1,It!==null&&Jo(It)&&(It=null),vt!==null&&Jo(vt)&&(vt=null),bt!==null&&Jo(bt)&&(bt=null),Nu.forEach(Yr),Gu.forEach(Yr)}function Uo(e,a){e.blockedOn===a&&(e.blockedOn=null,Yd||(Yd=!0,Ie.unstable_scheduleCallback(Ie.unstable_NormalPriority,cx)))}var qo=null;function jr(e){qo!==e&&(qo=e,Ie.unstable_scheduleCallback(Ie.unstable_NormalPriority,function(){qo===e&&(qo=null);for(var a=0;a<e.length;a+=3){var t=e[a],l=e[a+1],u=e[a+2];if(typeof l!="function"){if(_s(l||t)===null)continue;break}var o=_l(t);o!==null&&(e.splice(a,3),a-=3,Td(o,{pending:!0,data:u,method:t.method,action:l},l,u))}}))}function Nl(e){function a(d){return Uo(d,e)}It!==null&&Uo(It,e),vt!==null&&Uo(vt,e),bt!==null&&Uo(bt,e),Nu.forEach(a),Gu.forEach(a);for(var t=0;t<it.length;t++){var l=it[t];l.blockedOn===e&&(l.blockedOn=null)}for(;0<it.length&&(t=it[0],t.blockedOn===null);)Op(t),t.blockedOn===null&&it.shift();if(t=(e.ownerDocument||e).$$reactFormReplay,t!=null)for(l=0;l<t.length;l+=3){var u=t[l],o=t[l+1],f=u[Qe]||null;if(typeof o=="function")f||jr(t);else if(f){var n=null;if(o&&o.hasAttribute("formAction")){if(u=o,f=o[Qe]||null)n=f.formAction;else if(_s(u)!==null)continue}else n=f.action;typeof n=="function"?t[l+1]=n:(t.splice(l,3),l-=3),jr(t)}}}function Up(){function e(o){o.canIntercept&&o.info==="react-transition"&&o.intercept({handler:function(){return new Promise(function(f){return u=f})},focusReset:"manual",scroll:"manual"})}function a(){u!==null&&(u(),u=null),l||setTimeout(t,20)}function t(){if(!l&&!navigation.transition){var o=navigation.currentEntry;o&&o.url!=null&&navigation.navigate(o.url,{state:o.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var l=!1,u=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",a),navigation.addEventListener("navigateerror",a),setTimeout(t,100),function(){l=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",a),navigation.removeEventListener("navigateerror",a),u!==null&&(u(),u=null)}}}function Ps(e){this._internalRoot=e}Pf.prototype.render=Ps.prototype.render=function(e){var a=this._internalRoot;if(a===null)throw Error(I(409));var t=a.current,l=aa();kp(t,l,e,a,null,null)};Pf.prototype.unmount=Ps.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var a=e.containerInfo;kp(e.current,2,null,e,null,null),Nf(),a[Gl]=null}};function Pf(e){this._internalRoot=e}Pf.prototype.unstable_scheduleHydration=function(e){if(e){var a=ic();e={blockedOn:null,target:e,priority:a};for(var t=0;t<it.length&&a!==0&&a<it[t].priority;t++);it.splice(t,0,e),t===0&&Op(e)}};var Zr=Kr.version;if(Zr!=="19.2.5")throw Error(I(527,Zr,"19.2.5"));j.findDOMNode=function(e){var a=e._reactInternals;if(a===void 0)throw typeof e.render=="function"?Error(I(188)):(e=Object.keys(e).join(","),Error(I(268,e)));return e=Vh(a),e=e!==null?ec(e):null,e=e===null?null:e.stateNode,e};var mx={bundleType:0,version:"19.2.5",rendererPackageName:"react-dom",currentDispatcherRef:q,reconcilerVersion:"19.2.5"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(su=__REACT_DEVTOOLS_GLOBAL_HOOK__,!su.isDisabled&&su.supportsFiber))try{Pu=su.inject(mx),$e=su}catch{}var su;Vf.createRoot=function(e,a){if(!Jr(e))throw Error(I(299));var t=!1,l="",u=Mm,o=Tm,f=Dm;return a!=null&&(a.unstable_strictMode===!0&&(t=!0),a.identifierPrefix!==void 0&&(l=a.identifierPrefix),a.onUncaughtError!==void 0&&(u=a.onUncaughtError),a.onCaughtError!==void 0&&(o=a.onCaughtError),a.onRecoverableError!==void 0&&(f=a.onRecoverableError)),a=wp(e,1,!1,null,null,t,l,null,u,o,f,Up),e[Gl]=a.current,Es(e),new Ps(a)};Vf.hydrateRoot=function(e,a,t){if(!Jr(e))throw Error(I(299));var l=!1,u="",o=Mm,f=Tm,n=Dm,d=null;return t!=null&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onUncaughtError!==void 0&&(o=t.onUncaughtError),t.onCaughtError!==void 0&&(f=t.onCaughtError),t.onRecoverableError!==void 0&&(n=t.onRecoverableError),t.formState!==void 0&&(d=t.formState)),a=wp(e,1,!0,a,t??null,l,u,d,o,f,n,Up),a.context=Bp(null),t=a.current,l=aa(),l=Jd(l),u=xt(l),u.callback=null,St(t,u,l),t=l,a.current.lanes=t,Xu(a,t),ka(a),e[Gl]=a.current,Es(e),new Pf(a)};Vf.version="19.2.5"});var Fp=ba((Wx,Hp)=>{"use strict";function Ep(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Ep)}catch(e){console.error(e)}}Ep(),Hp.exports=qp()});var Pp=ba(Qf=>{"use strict";/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Lx=Symbol.for("react.transitional.element"),gx=Symbol.for("react.fragment");function _p(e,a,t){var l=null;if(t!==void 0&&(l=""+t),a.key!==void 0&&(l=""+a.key),"key"in a){t={};for(var u in a)u!=="key"&&(t[u]=a[u])}else t=a;return a=t.ref,{$$typeof:Lx,type:e,key:l,ref:a!==void 0?a:null,props:t}}Qf.Fragment=gx;Qf.jsx=_p;Qf.jsxs=_p});var ya=ba((t0,Vp)=>{"use strict";Vp.exports=Pp()});var ih=De(Fp(),1);var co=De(Ua(),1);var La=De(Ua(),1);var Np={tap:"\\u70B9\\u4E00\\u4E0B\\u4F19\\u4F34",timer:"\\u6BCF\\u9694\\u51E0\\u79D2",candy:"\\u5403\\u5230\\u7CD6\\u679C",carrot:"\\u5403\\u5230\\u841D\\u535C",mushroom:"\\u5403\\u5230\\u8611\\u83C7",rain:"\\u5F00\\u59CB\\u4E0B\\u96E8",cloud:"\\u78B0\\u5230\\u4E91\\u6735",night:"\\u591C\\u5E55\\u964D\\u4E34",day:"\\u5929\\u4EAE\\u4E86",big:"\\u53D8\\u5927\\u4EE5\\u540E",door:"\\u8FDB\\u4E0D\\u4E86\\u95E8",now:"\\u7B2C\\u4E00\\u6B21\\u89C1\\u9762"},px={grow:"\\u8EAB\\u4F53\\u53D8\\u5927",shrink:"\\u7F29\\u5C0F\\u4E00\\u70B9",jump:"\\u8DF3\\u4E00\\u8DF3",wings:"\\u957F\\u7FC5\\u8180\\u98DE\\u8D77\\u6765",candy:"\\u4E0B\\u7CD6\\u679C\\u96E8",rain:"\\u6765\\u4E00\\u573A\\u96E8",mushroom:"\\u957F\\u51FA\\u8611\\u83C7",rainbow:"\\u6302\\u4E0A\\u5F69\\u8679",flower:"\\u5F00\\u51FA\\u9C9C\\u82B1",snow:"\\u4E0B\\u96EA",carrot:"\\u957F\\u51FA\\u841D\\u535C",stars:"\\u4E0B\\u661F\\u661F\\u96E8",night:"\\u53D8\\u6210\\u591C\\u665A",day:"\\u53D8\\u6210\\u767D\\u5929",sleep:"\\u7761\\u7740\\u4E86",wake:"\\u9192\\u6765",home:"\\u56DE\\u5BB6",reset:"\\u6062\\u590D\\u539F\\u6837",heart:"\\u5192\\u51FA\\u7231\\u5FC3",sun:"\\u653E\\u6674"};var Xf=e=>e.kind==="momo"||e.kind==="doodle";function hx(){return{size:1,flight:-100,leap:-100,rest:!1,home:-100,won:!1,blocked:!1}}var Vs=e=>(e.when==="timer"?"\\u6BCF\\u9694 "+e.seconds+" \\u79D2":Np[e.when])+" \\u2192 "+px[e.then];function Gp(e,a){return((e-50)/40)**2+((a-54)/20.2)**2<1&&a>37}var eo=class{constructor(a,t=()=>Math.random()){this.random=t;U(this,"clock",0);U(this,"world");U(this,"actors",Object.create(null));U(this,"timer",Object.create(null));U(this,"effects",[]);U(this,"pending",[]);U(this,"log",[]);U(this,"theme","spring");U(this,"rainbow",-100);U(this,"weather","sun");U(this,"weatherEnd",-1);U(this,"seq",0);U(this,"last","");U(this,"warn","");U(this,"win","");this.world=a,this.update(a,!0)}note(a,t){this.log=[{message:a,rule:t,at:this.clock},...this.log].slice(0,12),t&&(this.last=t)}update(a,t=!1){let l=this.world;(t||l.theme!==a.theme)&&(this.theme=a.theme),this.world=a;let u=Object.create(null);for(let f of a.things.filter(Xf))u[f.id]=this.actors[f.id]||hx();this.actors=u,this.pending=this.pending.filter(f=>!!u[f.target]),this.effects=this.effects.filter(f=>!!u[f.target]);let o=new Set(a.rules.filter(f=>f.enabled&&f.when==="timer").map(f=>f.id));for(let f of Object.keys(this.timer))o.has(f)||delete this.timer[f];for(let f of a.rules){let n=l.rules.find(r=>r.id===f.id),d=t||!n||!n.enabled||n.when!==f.when||n.then!==f.then||n.seconds!==f.seconds||n.target!==f.target;f.enabled&&(d&&f.when==="timer"&&(this.timer[f.id]=this.clock+f.seconds),d&&f.when==="now"&&this.execute(f))}this.warn=""}add(a,t,l,u){this.pending.length<48&&this.pending.push({at:this.clock+l,target:t,fire:a,chain:u+1})}trigger(a,t="momo",l=0){if(l>12){this.warn="\\u6211\\u53D1\\u73B0\\u6CD5\\u5219\\u5728\\u7ED5\\u5708\\uFF01\\u6682\\u505C\\u4E86\\u8FD9\\u6761\\u8FDE\\u9501\\u53CD\\u5E94\\uFF0C\\u8BD5\\u7740\\u5173\\u6389\\u5176\\u4E2D\\u4E00\\u6761\\u3002",this.note(this.warn);return}let u=["rain","day","night"].includes(a),o=this.world.rules.filter(f=>f.enabled&&f.when===a&&(u||f.target===t));for(let f of o)this.execute(f,l);!o.length&&["tap","candy","carrot","mushroom"].includes(a)&&this.note(Np[a]+"\\u4E86\\uFF01\\u8981\\u4E0D\\u8981\\u4E3A\\u5B83\\u52A0\\u4E00\\u6761\\u6CD5\\u5219\\uFF1F")}execute(a,t=0){if(!a.enabled||!this.actors[a.target])return;let l=this.world.things.find(u=>u.id===a.target);this.note((l?.name||"")+" \\xB7 "+Vs(a),a.id),this.do(a.then,a.target,t)}spawn(a,t,l,u,o=!1){let f=this.world.things.find(n=>n.id===l);for(let n=0;n<t;n++){let d=o&&n===0,r=d?f?.x??49:19+this.random()*61,s=d?(f?.y??65)-6:46+this.random()*22,x=a==="flowers"?7:a==="mushroom"||a==="carrot"?8:a==="drop"?1.1:a==="heart"?1.85:3.2;this.effects.push({id:++this.seq,type:a,x:r,y:s,start:this.clock+(d?0:.15+this.random()*(a==="drop"?3:1.55)),t:0,duration:x,auto:d,target:l,chain:u})}this.effects.length>125&&this.effects.splice(0,this.effects.length-125)}eat(a,t=a.target){this.effects.includes(a)&&(this.effects=this.effects.filter(l=>l!==a),(a.type==="candy"||a.type==="mushroom"||a.type==="carrot")&&this.trigger(a.type,t,a.chain+1),a.type==="star"&&(this.do("heart",t),this.note("\\u4F60\\u63A5\\u4F4F\\u4E86\\u4E00\\u9897\\u661F\\u661F\\uFF01")))}do(a,t="momo",l=0){let u=this.actors[t];if(!u)return;l||(this.warn="");let o=this.world.things.find(f=>f.id===t)?.name||"\\u5C0F\\u4F19\\u4F34";if(a==="candy"||a==="stars"||a==="snow"||a==="rain"){this.weather=a,this.weatherEnd=this.clock+5,this.spawn(a==="rain"?"drop":a==="stars"?"star":a,a==="rain"?58:a==="snow"?40:12,t,l,a==="candy"),a==="rain"&&this.add("rain",t,.4,l);return}a==="grow"&&(u.size=Math.min(1.95,u.size+.42),this.add("big",t,.36,l),u.leap=this.clock),(a==="shrink"||a==="reset")&&(u.size=a==="reset"?1:Math.max(.54,u.size-.48),a==="reset"&&(u.rest=!1,u.flight=-100),u.size<=1.27&&u.blocked&&(this.note("\\u73B0\\u5728\\u5927\\u5C0F\\u6B63\\u597D\\uFF0C\\u518D\\u8BD5\\u8BD5\\u56DE\\u5BB6\\u5427\\uFF01"),u.blocked=!1,this.warn="")),a==="jump"&&(u.leap=this.clock,u.rest=!1),a==="wings"&&(u.rest=!1,u.flight=this.clock,this.add("cloud",t,1.27,l)),a==="rainbow"&&(this.rainbow=this.clock),a==="sleep"&&(u.rest=!0),a==="wake"&&(u.rest=!1),(a==="night"||a==="day")&&(this.theme=a==="night"?"night":"spring",this.add(a,t,.32,l)),a==="sun"&&(this.weather="sun",this.effects=this.effects.filter(f=>f.type!=="drop"&&f.type!=="snow"),this.theme="spring",this.add("day",t,.35,l)),(a==="mushroom"||a==="carrot")&&this.spawn(a,5,t,l,!0),a==="flower"&&this.spawn("flowers",11,t,l),a==="heart"&&this.spawn("heart",12,t,l),a==="home"&&(u.home=this.clock,u.won=!1,u.rest=!1,u.size>1.27?(u.blocked=!0,this.warn=o+"\\u592A\\u5927\\uFF0C\\u8FDB\\u4E0D\\u4E86\\u95E8\\uFF01\\u4F60\\u80FD\\u60F3\\u529E\\u6CD5\\u8BA9\\u5B83\\u53D8\\u5C0F\\u5417\\uFF1F",this.note(this.warn),this.add("door",t,1.04,l)):(u.blocked=!1,u.won=!0,this.win=o+"\\u5230\\u5BB6\\u4E86\\uFF01",this.note(this.win),this.spawn("heart",9,t,l)))}tick(a){this.clock+=a,this.clock>this.weatherEnd&&(this.weather="sun");for(let u of this.world.rules)u.enabled&&u.when==="timer"&&this.clock>=this.timer[u.id]&&(this.timer[u.id]+=u.seconds,this.execute(u));let t=this.pending.filter(u=>u.at<=this.clock);this.pending=this.pending.filter(u=>u.at>this.clock),t.forEach(u=>this.trigger(u.fire,u.target,u.chain));let l=[];for(let u of this.effects)u.t=(this.clock-u.start)/u.duration,u.auto&&this.clock-u.start>(u.type==="candy"?1.38:1.04)&&l.push(u);l.forEach(u=>this.eat(u)),this.effects=this.effects.filter(u=>u.t<1)}};var ae=De(ya(),1);function ga(e,a){return a?.[e]||"./art/"+e+".webp"}function xx({fx:e,sim:a,pics:t,eat:l}){let{t:u,type:o,x:f,y:n}=e;if(u<0)return null;let d=["flowers","mushroom","carrot"].includes(o),r=o==="snow"||o==="drop",s=Math.min(1,u/(e.auto?.425:.57)),x=d?n:o==="heart"?n-u*35:(o==="drop"?u:s*s)*(n+2)-2,h=d||e.auto||o==="drop"?0:Math.sin(u*7+e.id)*2.5,m=e.auto&&d?Math.max(0,Math.min(1,(a.clock-e.start-.4)/.6)):0,L=x-(d?3:0)+Math.sin(s*Math.PI)*-2,w={left:f+h+Math.sin(m*Math.PI)*6+"%",top:L-5*m+"%",opacity:Math.min(1,Math.max(0,(1-u)*4)),zIndex:e.auto?97:Math.round(n+3),transform:"translate(-50%, -50%) rotate("+(d?0:o==="drop"?12:(s-1)*180+e.id*52)+"deg) scale("+(d?Math.min(1,(a.clock-e.start)*4):1)+")"};if(r||o==="heart")return(0,ae.jsx)("i",{"aria-hidden":!0,className:"weather fx-"+o,style:w,children:o==="heart"?"\\u2665":""});let B={candy:"\\u7CD6\\u679C",mushroom:"\\u8611\\u83C7",carrot:"\\u80E1\\u841D\\u535C",star:"\\u661F\\u661F",flowers:"\\u82B1\\u675F"},p=(0,ae.jsx)("img",{src:ga(o,t),alt:"",draggable:"false"});return o==="flowers"?(0,ae.jsx)("div",{className:"weather flower-fx",style:w,children:p}):(0,ae.jsx)("button",{"aria-label":"\\u6361\\u8D77"+B[o],className:"weather pick-up "+o,style:w,onClick:i=>{i.stopPropagation(),l(e)},children:p})}function Xp({theme:e,pics:a}){return(0,ae.jsxs)("div",{"aria-hidden":!0,className:"sky-layer theme-"+e,children:[(0,ae.jsx)("div",{className:"sky-noise"}),(0,ae.jsx)("div",{className:"orbital-sun"}),Array.from({length:7},(t,l)=>(0,ae.jsx)("img",{src:ga("puff",a),className:"bg-puff p"+l,alt:""},l)),Array.from({length:28},(t,l)=>(0,ae.jsx)("i",{style:{left:l*59%99+"%",top:l*97%83+"%",animationDelay:-l*.534+"s"}},l))]})}function Qp({sim:e,selected:a,speed:t,choose:l,clickLand:u,move:o,tool:f,pics:n,refresh:d,ding:r}){let[,s]=(0,La.useState)(0),x=(0,La.useRef)(null),h=(0,La.useRef)(null),[m,L]=(0,La.useState)(null),w=(0,La.useRef)(!1),[B,p]=(0,La.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);(0,La.useEffect)(()=>{let S=window.matchMedia("(prefers-reduced-motion: reduce)"),M=()=>p(S.matches);return S.addEventListener("change",M),()=>S.removeEventListener("change",M)},[]);let i=(0,La.useRef)(d);i.current=d,(0,La.useEffect)(()=>{if(!t)return;let S=0,M=performance.now(),y=e.log,D=e.theme,O=e.warn;function z(E){let Z=E-M;if(Z>=32&&t>0){M=E;let k=e.effects.length>0||e.clock-e.rainbow<7||Object.values(e.actors).some(v=>e.clock-v.flight<3.6||e.clock-v.home<2.8||e.clock-v.leap<.65);e.tick(Math.min(Z/1e3,.13)*t),(k||e.effects.length||e.log!==y)&&s(v=>v+1),(y!==e.log||D!==e.theme||O!==e.warn)&&(y=e.log,D=e.theme,O=e.warn,i.current?.())}S=requestAnimationFrame(z)}return S=requestAnimationFrame(z),()=>cancelAnimationFrame(S)},[e,t]);let c=S=>{let M=x.current.getBoundingClientRect();return{x:Math.round(1e3*(S.clientX-M.left)/M.width)/10,y:Math.round(1e3*(S.clientY-M.top)/M.height)/10}};function g(S){let M=Xf(S),y=e.actors[S.id],D=y?e.clock-y.home:5,O=y?e.clock-y.flight:9,z=y?e.clock-y.leap:5,E=O>=0&&O<3.6?Math.sin(Math.PI*O/3.6)**.8:0,Z=z>=0&&z<.65?4*(z/.65)*(1-z/.65):0,k=D<2.8?Math.min(1,Math.min(D,2.8-D)/.9):0,v=m?.id===S.id?m:S,b=v.x+(41.5-v.x)*k+(E?E*14:0),A=v.y+(54.6-v.y)*k-25*E-Z*11-(k?Math.abs(Math.sin(D*13))*2:0),R=M&&!y.rest&&!B&&(E||Z)?.42*Math.sin(e.clock*3+S.x):0,C=S.image||ga(S.kind,n),H=M?y.size:1,ue=a===S.id;return(0,ae.jsxs)("button",{className:"placed "+S.kind+(ue?" chosen":"")+(M?" friend":"")+(M&&!y.rest&&!E&&!Z&&!B?" breathe":""),title:S.name,"aria-label":S.name,"data-size":M?y.size:1,style:{left:b+"%",top:A+"%",zIndex:Math.round(v.y)+(m?.id===S.id?32:0),width:M?16.8*H+"%":void 0},onClick:Oe=>{if(Oe.stopPropagation(),w.current){w.current=!1;return}M?(l(S.id),e.trigger("tap",S.id),r?.(587),i.current?.()):l(S.id),s(Ue=>Ue+1)},onPointerDown:Oe=>{w.current=!1,o&&(Oe.currentTarget.setPointerCapture(Oe.pointerId),h.current={id:S.id,...c(Oe),started:!1})},onPointerMove:Oe=>{let Ue=h.current;if(!Ue||!o||Ue.id!==S.id)return;let Ia=c(Oe);if(Math.abs(Ia.x-Ue.x)+Math.abs(Ia.y-Ue.y)>1.4&&(Ue.started=!0),Ue.started){let F=Ia.x-Ue.x+S.x,K=Ia.y-Ue.y+S.y;Gp(F,K)&&L({x:F,y:K,id:S.id})}},onPointerUp:()=>{m&&o&&h.current?.started&&(w.current=!0,o(S.id,m.x,m.y)),L(null),h.current=null},onPointerCancel:()=>{L(null),h.current=null},children:[(0,ae.jsx)("span",{className:"placed-shadow",style:{opacity:E||Z?.12:.29}}),ue&&M&&e.world.things.filter(Xf).length>1&&(0,ae.jsx)("span",{className:"pet-name",children:S.name}),E>0&&(0,ae.jsxs)("div",{className:"fairy-wings",children:[(0,ae.jsx)("i",{}),(0,ae.jsx)("i",{})]}),M&&y.rest&&(0,ae.jsx)("b",{className:"doze",children:"z z Z"}),S.kind==="pond"||S.kind==="rock"?(0,ae.jsx)("i",{className:"geo-"+S.kind}):(0,ae.jsx)("img",{draggable:!1,src:C,alt:"",style:{transform:"translateY("+-R*1.6+"%) rotate("+(M&&y.rest?-19:0)+"deg)",opacity:k===1&&y?.won?.1:1}})]},S.id)}return(0,ae.jsxs)("div",{className:"island-canvas "+(f?"placing":"")+(t===0?" paused":""),ref:x,onClick:S=>{let{x:M,y}=c(S);u?.(M,y)},children:[e.clock-e.rainbow<7&&(0,ae.jsx)("div",{className:"rainbow-arch","aria-label":"\\u5F69\\u8679"}),(0,ae.jsx)("img",{className:"landmass",alt:"\\u4E00\\u5EA7\\u6709\\u5C0F\\u6728\\u5C4B\\u3001\\u68EE\\u6797\\u3001\\u7011\\u5E03\\u548C\\u6728\\u6865\\u7684\\u7ACB\\u4F53\\u5C0F\\u5C9B",src:ga("island",n),draggable:!1}),(0,ae.jsx)("div",{className:"kiln",children:[0,1,2].map(S=>(0,ae.jsx)("i",{style:{animationDelay:-S*1.1+"s"}},S))}),(0,ae.jsx)("div",{className:"falls",children:Array.from({length:7},(S,M)=>(0,ae.jsx)("b",{style:{left:M*13+"%",animationDelay:-M*.31+"s"}},M))}),e.world.things.map(g),e.effects.map(S=>(0,ae.jsx)(xx,{sim:e,fx:S,pics:n,eat:M=>{e.eat(M,a),r?.(780),s(y=>y+1),i.current?.()}},S.id))]})}var ua=De(Ua(),1);var jf=De(Ua());/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Yp=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Sx=e=>e.replace(/^([A-Z])|[\\s-_]+(\\w)/g,(a,t,l)=>l?l.toUpperCase():t.toLowerCase()),Xs=e=>{let a=Sx(e);return a.charAt(0).toUpperCase()+a.slice(1)},Yf=(...e)=>e.filter((a,t,l)=>!!a&&a.trim()!==""&&l.indexOf(a)===t).join(" ").trim(),jp=e=>{for(let a in e)if(a.startsWith("aria-")||a==="role"||a==="title")return!0};var ao=De(Ua());/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Zp={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Kp=(0,ao.forwardRef)(({color:e="currentColor",size:a=24,strokeWidth:t=2,absoluteStrokeWidth:l,className:u="",children:o,iconNode:f,...n},d)=>(0,ao.createElement)("svg",{ref:d,...Zp,width:a,height:a,stroke:e,strokeWidth:l?Number(t)*24/Number(a):t,className:Yf("lucide",u),...!o&&!jp(n)&&{"aria-hidden":"true"},...n},[...f.map(([r,s])=>(0,ao.createElement)(r,s)),...Array.isArray(o)?o:[o]]));/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var re=(e,a)=>{let t=(0,jf.forwardRef)(({className:l,...u},o)=>(0,jf.createElement)(Kp,{ref:o,iconNode:a,className:Yf(\`lucide-\${Yp(Xs(e))}\`,\`lucide-\${e}\`,l),...u}));return t.displayName=Xs(e),t};/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Cx=[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]],to=re("arrow-left",Cx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var yx=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],jl=re("arrow-right",yx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ix=[["path",{d:"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",key:"1ol0lm"}],["path",{d:"M8 10h8",key:"c7uz4u"}],["path",{d:"M8 18h8",key:"1no2b1"}],["path",{d:"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6",key:"1fr6do"}],["path",{d:"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2",key:"donm21"}]],Zl=re("backpack",Ix);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var vx=[["path",{d:"m6 17 5-5-5-5",key:"xnjwq"}],["path",{d:"m13 17 5-5-5-5",key:"17xmmf"}]],Kl=re("chevrons-right",vx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var bx=[["path",{d:"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",key:"mvr1a0"}]],Jl=re("heart",bx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Ax=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1",key:"kaeet6"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1",key:"1wsw3u"}]],lo=re("pause",Ax);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Mx=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",key:"10ikf1"}]],Wt=re("play",Mx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Tx=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]],$t=re("rotate-ccw",Tx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Dx=[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]],kt=re("sparkles",Dx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var wx=[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]],uo=re("star",wx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Bx=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]],oo=re("volume-2",Bx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var kx=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]],fo=re("volume-x",kx);/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Zf={ocean:"\\u73CA\\u745A\\u6D77\\u5E95",forest:"\\u8611\\u83C7\\u68EE\\u6797",space:"\\u6708\\u7403\\u57FA\\u5730",shore:"\\u706F\\u5854\\u6D77\\u5CB8",snow:"\\u51B0\\u96EA\\u5C71\\u8C37",candy:"\\u7CD6\\u679C\\u57CE\\u5821",desert:"\\u843D\\u65E5\\u6C99\\u6F20",town:"\\u5F69\\u8679\\u5C0F\\u9547",paper:"\\u7A7A\\u767D\\u753B\\u7EB8",dream:"\\u5E7B\\u60F3\\u661F\\u7403"},Jp={find:"\\u5BFB\\u5B9D",catch:"\\u63A5\\u4E1C\\u897F",dodge:"\\u8EB2\\u907F",movie:"\\u52A8\\u753B",explore:"\\u81EA\\u7531\\u4E92\\u52A8"};var Wp={clear:"\\u6674\\u5929",bubble:"\\u6CE1\\u6CE1",rain:"\\u4E0B\\u96E8",snow:"\\u4E0B\\u96EA",spark:"\\u6D41\\u661F",sunset:"\\u65E5\\u843D",night:"\\u591C\\u665A"},Rx={bunny:"\\u5C0F\\u767D\\u5154",kitten:"\\u5C0F\\u732B",puppy:"\\u5C0F\\u72D7",fox:"\\u5C0F\\u72D0\\u72F8",bear:"\\u5C0F\\u718A",panda:"\\u718A\\u732B",chick:"\\u5C0F\\u9E21",frog:"\\u5C0F\\u9752\\u86D9",penguin:"\\u4F01\\u9E45",dino:"\\u5C0F\\u6050\\u9F99"},zx={...Rx,star:"\\u661F\\u661F",pearl:"\\u73CD\\u73E0",gem:"\\u5B9D\\u77F3",apple:"\\u82F9\\u679C",candy:"\\u7CD6\\u679C",heart:"\\u7231\\u5FC3",shell:"\\u8D1D\\u58F3",carrot:"\\u80E1\\u841D\\u535C",mushroom:"\\u8611\\u83C7",flowers:"\\u9C9C\\u82B1",fish:"\\u5C0F\\u9C7C",jelly:"\\u6C34\\u6BCD",drop:"\\u96E8\\u6EF4",storm:"\\u4E4C\\u4E91",puff:"\\u767D\\u4E91",rocket:"\\u706B\\u7BAD",planet:"\\u661F\\u7403",snowman:"\\u96EA\\u4EBA",castle:"\\u57CE\\u5821",coral:"\\u73CA\\u745A",tree1:"\\u677E\\u6811",tree2:"\\u82F9\\u679C\\u6811",tree4:"\\u6A31\\u82B1\\u6811",hut:"\\u5C0F\\u6728\\u5C4B",momo:"\\u56E2\\u5B50"};var Ox={home:"\\u56DE\\u5BB6",walk:"\\u7275\\u624B\\u6563\\u6B65",hug:"\\u62B1\\u4E00\\u62B1",dance:"\\u8DF3\\u821E",spin:"\\u8F6C\\u5708",jump:"\\u6B22\\u547C\\u8DF3\\u8DC3",glide:"\\u98DE\\u4E0A\\u5929\\u7A7A",sleep:"\\u7761\\u7740\\u4E86",still:"\\u505C\\u7559"};var Ce=(e,a,t)=>Math.min(t,Math.max(a,e));function Ra(e,a){return e.startsWith("@")?a.find(t=>t.id===e.slice(1))?.name||"\\u4F19\\u4F34":zx[e]}function Kf(e,a,t){let l=e.getBoundingClientRect();return{x:Ce(Math.round((a-l.left)*1e3/l.width)/10,5,95),y:Ce(Math.round((t-l.top)*1e3/l.height)/10,10,90)}}function $p(e,a){let t=e.mode==="explore"&&e.objects.find(f=>f.id===e.meet);if(t)return"\\u8D70\\u5230"+Ra(t.source,a)+"\\u8EAB\\u8FB9";let l=[...new Set(e.objects.filter(f=>f.role==="prize").map(f=>Ra(f.source,a)))],u=l.length===1?l[0]:"\\u5B9D\\u7269",o=e.objects.some(f=>f.role==="danger")?"\\uFF0C\\u8EB2\\u5F00\\u7EA2\\u5708":"";return e.mode==="explore"?e.goal?.trim()?"\\u628A\\u300C"+e.goal.trim()+"\\u300D\\u88C5\\u8FDB\\u80CC\\u5305":"\\u81EA\\u7531\\u63A2\\u7D22 \\xB7 \\u70B9\\u70B9\\u821E\\u53F0\\u4E0A\\u7684\\u9053\\u5177":e.mode==="movie"?"\\u770B\\u52A8\\u753B \\xB7 "+e.steps.reduce((f,n)=>f+n.duration,0)+" \\u79D2":e.mode==="dodge"?"\\u8EB2\\u5F00\\u7EA2\\u5708 "+e.seconds+" \\u79D2":(e.mode==="catch"?"\\u5DE6\\u53F3\\u79FB\\u52A8\\uFF0C\\u63A5\\u4F4F ":"\\u79FB\\u52A8\\u4E3B\\u89D2\\uFF0C\\u627E\\u9F50 ")+e.target+" \\u4E2A"+u+o}function Qs(e,a){let t=e.finale;if(!t)return"";let l=e.objects.find(f=>f.id===t.friend),u=l&&Ra(l.source,a),o=t.action==="home"&&u?"\\u624B\\u62C9\\u624B\\u56DE\\u5BB6":Ox[t.action];return[t.place&&Zf[t.place],t.sky&&Wp[t.sky],t.rainbow&&"\\u51FA\\u5F69\\u8679",(u?"\\u548C"+u+"\\u4E00\\u8D77":"")+o].filter(Boolean).join(" \\xB7 ")}function Ys(e,a){let t=e.scenes[a],l=e.scenes[a+1];return t.exits.length?t.exits:l?[{label:"\\u4E0B\\u4E00\\u5E55 \\xB7 "+l.title,to:l.id}]:[]}function Wl(e){let a=e>>>0;return()=>(a=Math.imul(1664525,a)+1013904223>>>0,a/4294967296)}var js=e=>e.steps.reduce((a,t)=>a+t.duration,0);function eh(e,a){if(a<1)return[];let t=e.scenes.slice(0,a).flatMap(o=>(o.magic||[]).filter(f=>f.enabled&&f.then==="gift").map(f=>f.gift?.trim())),l=e.scenes[a],u=[...(l.magic||[]).map(o=>o.need?.trim()||""),l.goal?.trim()||""];return[...new Set(u.filter(o=>o&&t.includes(o)))]}var Jf=(e,a,t)=>e+(a-e)*t,Zs=e=>e*e*(3-2*e),Wf=e=>Ce(e,0,1),$f=e=>e.action==="home"?3.9:e.action==="still"?1.8:3.2;function ah(e,a,t,l,u,o){let f=Wf(a/$f(e)),n=Wf(f/.28),d=Wf((f-.28)/.68),r=Zs(d),s=(l?.x??t.x+1)>=t.x?1:-1,x=l?(t.x+l.x)*.5:t.x,h=Ce(x,23,77),m=h>=50?-1:1,L=e.action==="home",w=L?50+m*24:e.action==="walk"?50+m*27:50,B=L||e.action==="walk",p=Math.sin(d*Math.PI),i=Math.sin(d*Math.PI*6),c=B?Math.sin(d*Math.PI*10):0,g=l?Ce((u+o)*.425,8.5,24):0,S=!!l&&n>.95&&B,M=(y,D,O)=>{let z=Jf(h,w,r)+D*g/2,E=Jf(74,L?72:74,r)-(O-14)*.57,Z=0;switch(e.action){case"home":case"walk":Z=c*6,E-=Math.abs(c)*2;break;case"dance":z+=i*p*4.5,Z=i*18,E-=Math.abs(i)*6;break;case"spin":Z=r*360*(D||1),E-=p*9;break;case"jump":E-=Math.abs(Math.sin(d*Math.PI*3))*20,Z=i*7;break;case"glide":E-=r*43,z+=12*p,Z=p*12;break;case"hug":z-=D*g*.215*r,Z=-D*12*r;break;case"sleep":Z=22*r,E+=3*r;break;case"still":l||(z=y.x,E=y.y)}let k=Zs(n);return{x:Jf(y.x,z,k),y:Jf(y.y,E,k)-Math.sin(n*Math.PI)*3,angle:Z,lean:0,pose:e.action==="sleep"&&f>.65?"sleep":"walk",index:0,line:""}};return{p:f,hero:M(t,l?-s:0,u),friend:l&&M(l,s,o),house:L?{x:w,y:50,fade:Zs(Wf(f/.35))}:null,linked:S,hearts:!!l&&(f>.34&&(B||e.action==="hug")||f>.72)}}var th=Math.PI,no=(e,a)=>Math.hypot(e.x-a.x,(e.y-a.y)*.5625);function Ux(e,a,t){let l=a.path?.length||0,u=Ce(t,0,1)*(l+1),o=Math.min(Math.floor(u),l),f=o?a.path[o-1]:e,n=o<l?a.path[o]:a,d=u-o;return{x:f.x+(n.x-f.x)*d,y:f.y+(n.y-f.y)*d}}function en(e,a){let t=e.steps[a].actor||"";for(let u=a-1;u>=0;u--){let o=e.steps[u];if((o.actor||"")===t)return{x:o.x,y:o.y}}let l=e.objects.find(u=>u.id===t)||e.start;return{x:l.x,y:l.y}}function so(e,a,t){let l=uh(e,t);if((e.steps[l.index].actor||"")===a)return l;for(let o=l.index-1;o>=0;o--){let f=e.steps[o];if((f.actor||"")===a)return{...f,index:o,angle:f.pose==="sleep"?23:0,lean:0,line:""}}let u=e.objects.find(o=>o.id===a)||e.start;return{x:u.x,y:u.y,pose:"walk",index:-1,angle:0,lean:0,line:""}}function uh(e,a){let t=Math.max(0,a);for(let l=0;l<e.steps.length;l++){let u=e.steps[l];if(t<=u.duration||l===e.steps.length-1){let o=Ce(t/u.duration,0,1),f=o*o*(3-2*o),n=Math.sin(th*o),d=Math.sin(th*o*6),r=Ux(en(e,l),u,f),s=0,x=0;switch(u.pose){case"walk":r.y-=Math.abs(d)*2,s=d*6;break;case"glide":r.y-=n*(u.path?.length?0:14),s=n*(u.x<en(e,l).x?-16:16);break;case"dance":r.x+=n*d*4,r.y-=Math.abs(d)*5,s=d*16;break;case"jump":r.y-=4*o*(1-o)*(u.path?.length?6:26),x=-.08*n;break;case"spin":s=f*360,r.y-=n*7;break;case"sleep":s=23*f,x=.05*d;break}return r.x=Ce(r.x,5,95),r.y=Ce(r.y,11,90),{...r,angle:s,lean:x,pose:u.pose,line:u.line,index:l}}t-=u.duration}throw Error("\\u52A8\\u753B\\u9700\\u8981\\u4E00\\u4E2A\\u52A8\\u4F5C")}function lh(e,a=0){return{...e,template:e.id,origin:{x:e.x,y:e.y},since:a,vx:0,vy:0}}function qx(e,a){let t=a-e.since,{x:l,y:u}=e.origin;return e.move==="drift"?{x:Ce(l+8*Math.sin(t*1.35),4,96),y:Ce(u+4*Math.sin(t*2),6,94)}:e.move==="bob"?{x:l,y:Ce(u+Math.sin(t*2.1)*3,6,94)}:e.move==="patrol"?{x:Ce(l+Math.sin(t*.85)*23,4,96),y:u}:{x:l,y:u}}var Ex=e=>e.mode==="dodge"?"danger":"prize",io=class{constructor(a,t=[]){this.s=a;this.initialBag=t;U(this,"time",0);U(this,"score",0);U(this,"status","playing");U(this,"hp");U(this,"invincible",0);U(this,"hero");U(this,"aim",null);U(this,"input",{x:0,y:0});U(this,"bodies",[]);U(this,"random");U(this,"length");U(this,"prizes");U(this,"hazards");U(this,"spawnAt",0);U(this,"count",0);U(this,"recovered",0);U(this,"spares",0);U(this,"touching",new Set);U(this,"sky");U(this,"altered",1);U(this,"slowUntil",0);U(this,"protection",0);U(this,"rainbow",0);U(this,"passage","");U(this,"speech","");U(this,"spokenUntil",0);U(this,"activated",[]);U(this,"lastBeat",0);U(this,"elapsed",0);U(this,"log",[]);U(this,"bag");U(this,"endingTime",0);this.bag=new Set(t),this.hero={...a.start},this.hp=a.lives,this.sky=a.weather,this.random=Wl(a.seed),this.length=a.mode==="movie"?js(a):a.seconds,this.prizes=a.objects.filter(l=>l.role==="prize"),this.hazards=a.objects.filter(l=>l.role==="danger"),this.bodies=a.objects.filter(l=>a.mode==="movie"||a.mode==="find"||a.mode==="explore"||l.role==="decoration"||l.role==="friend").map(l=>lh(l)),a.mode==="find"&&(this.spares=Math.max(0,a.target-this.prizes.length)),a.mode==="catch"&&(this.hero.y=79,this.drop()),a.mode==="dodge"&&(this.invincible=1.25,this.drop())}cast(a,t=0,l){for(let u of this.s.magic||[]){if(!u.enabled||u.when!==a||u.object&&u.object!==l?.template||(a==="score"||a==="time"||a==="beat")&&u.n!==t)continue;let o=u.need?.trim();if(o&&!this.bag.has(o)){a!=="begin"&&(this.speech="\\u5148\\u627E\\u5230\\u300C"+o+"\\u300D\\u5427",this.spokenUntil=this.time+2.5);continue}switch(this.activated=[{id:u.id,at:this.time},...this.activated].slice(0,30),u.then){case"gift":{let f=u.gift?.trim();f&&(this.bag.add(f),this.speech="\\u5F97\\u5230\\u4E86\\u300C"+f+"\\u300D\\uFF01",this.spokenUntil=this.time+2.5);break}case"say":this.speech=u.line,this.spokenUntil=this.time+3;break;case"weather":this.sky=u.sky;break;case"rainbow":this.rainbow=this.time+3;break;case"grow":this.altered=Math.min(1.7,this.altered+.22);break;case"shrink":this.altered=Math.max(.54,this.altered-.21);break;case"heal":this.hp=Math.min(9,this.hp+1);break;case"slow":this.slowUntil=this.time+4;break;case"shield":this.protection=this.time+4,this.invincible=4;break;case"portal":case"finish":this.passage=u.then==="finish"?"end":u.to||"end",this.complete();return}}}get running(){return this.status==="playing"||this.status==="ending"}complete(){this.status==="playing"&&(this.aim=null,this.input={x:0,y:0},this.status=this.s.finale?"ending":"won")}previewEnding(){this.s.finale&&this.complete()}skipEnding(){this.status==="ending"&&this.s.finale&&(this.endingTime=$f(this.s.finale),this.status="won")}get ending(){let a=this.s.finale;if(!a||this.status!=="ending"&&this.status!=="won")return;let t=this.bodies.find(f=>f.id===a.friend),l=this.s.mode==="movie",u=l?so(this.s,"",this.time):this.hero,o=t&&l&&this.s.steps.some(f=>f.actor===t.id)?so(this.s,t.id,this.time):t;return ah(a,this.endingTime,u,o,(l?15:12)*this.scale,t?.size||0)}get unlocked(){if(this.s.meet)return this.status==="ending"||this.status==="won";let a=this.s.goal?.trim();return!a||this.bag.has(a)}finishExploring(){this.s.mode==="explore"&&this.status==="playing"&&this.unlocked&&this.complete()}tap(a){if(this.s.mode!=="explore"||this.status!=="playing")return;let t=this.bodies.find(l=>l.id===a);t&&(this.aim=null,t.line&&(this.speech=t.line,this.spokenUntil=this.time+2.5),this.cast("tap",0,t))}aimAt(a){this.aim={x:a.x,y:this.s.mode==="catch"?79:a.y}}get frame(){if(this.s.mode==="movie")return uh(this.s,this.time);let a=this.log[0],t=a?this.time-a.at:10,l=a?.kind==="prize",u=Ce(t/.58,0,1),o=l&&this.s.effect==="spin"?360*u:a?.kind==="danger"&&u<1?Math.sin(u*Math.PI*6)*12:0,f=l&&this.s.effect==="jump"?64*u*(1-u):0,n=a&&t<1.9?a.line:"";return{x:this.hero.x,y:Math.max(9,this.hero.y-f),angle:o,lean:0,pose:"walk",line:n,index:0}}get scale(){return Ce(this.altered*(this.s.effect==="grow"?Math.min(1.52,1+this.score*.1):this.s.effect==="shrink"?Math.max(.68,1-this.score*.09):1),.54,1.7)}get seconds(){return Math.max(0,Math.ceil(this.length-this.time))}get left(){return this.s.target-this.score}get samples(){return Ex(this.s)==="prize"?this.prizes:this.hazards}location(){let a={x:50,y:50},t=0;for(let l=0;l<35;l++){let u={x:10+this.random()*80,y:20+this.random()*62},o=Math.min(no(u,this.hero),...this.bodies.map(f=>no(u,f)));if(o>t&&(t=o,a=u),o>16)break}return a}spawn(a,t){let l=lh({...a,...t,id:a.id+"-"+ ++this.count},this.time);return l.template=a.id,this.bodies.push(l),l}drop(){let a=this.s.mode==="dodge",l=a||this.hazards.length>0&&this.count%3===2?this.hazards:this.prizes;if(!l.length)return;let u=l[this.recovered++%l.length],o=[0,.84,1.08,1.36][this.s.speed],f=a&&this.count%3===1,n=this.count===0?u.x:8+this.random()*84,d=this.spawn(u,f?{x:-6,y:12+this.random()*76}:{x:n,y:-6}),r=a&&this.count%4===0;d.vy=f?0:(23+this.random()*9)*o,d.vx=f?21*o:r?(this.hero.x-n)*d.vy/Math.max(40,this.hero.y+6):0,this.spawnAt=this.time+(a?.66:.88)/o}move(a){let{x:t,y:l}=this.input,u=a*48;if(t||l){this.aim=null;let o=Math.hypot(t,l);this.hero.x+=t*u/o,this.hero.y+=l*u/(.5625*o)}else if(this.aim){let o=no(this.hero,this.aim),f=o>u?u/o:1;this.hero.x+=(this.aim.x-this.hero.x)*f,this.hero.y+=(this.aim.y-this.hero.y)*f,f===1&&(this.aim=null)}this.hero.x=Ce(this.hero.x,5,95),this.hero.y=this.s.mode==="catch"?79:Ce(this.hero.y,11,90)}contact(a){if(!(no(this.hero,a)<Math.max(3.9,3.4*this.scale+a.size*(a.role==="danger"?.26:.39)))||a.role==="decoration")return!1;let l=(u,o)=>{this.log=[{kind:u,at:this.time,line:o,id:a.id,x:a.x,y:a.y},...this.log].slice(0,25)};if(a.role==="friend")return this.touching.has(a.id)||(a.line&&l("talk",a.line),this.cast("meet",0,a),this.s.mode==="explore"&&this.s.meet===a.id&&this.complete(),this.touching.add(a.id)),!1;if(a.role==="danger"){if(this.invincible>0)return!1;if(this.hp--,this.invincible=1.6,l("danger",a.line||"\\u54CE\\u5440\\uFF01"),this.cast("hit",0,a),this.hp<=0&&this.status==="playing"&&(this.status="lost"),this.s.mode==="find"||this.s.mode==="explore"){let u=this.location();return Object.assign(a,u,{origin:u,since:this.time}),!1}return!0}return this.score++,l("prize",a.line||"+1"),this.cast("collect",this.score,a),this.status==="playing"&&this.cast("score",this.score,a),this.s.mode!=="explore"&&this.score>=this.s.target&&this.complete(),!0}update(a){let{mode:t}=this.s;this.time||this.cast("begin");let l=Math.floor(this.time+1e-7);if(this.time+=a,Math.floor(this.time+1e-7)>l&&this.cast("time",l+1),t==="movie"){let f=this.frame.index+1;f!==this.lastBeat&&(this.lastBeat=f,this.cast("beat",f))}if(this.status!=="playing")return;let u=this.slowUntil>this.time?.35:1;this.invincible=Math.max(0,this.invincible-a),t!=="movie"&&(this.move(a),(t==="catch"||t==="dodge")&&(this.spawnAt+=a*(1-u),this.spawnAt<=this.time&&this.drop()));for(let f of this.touching){let n=this.bodies.find(d=>d.id===f);(!n||no(this.hero,n)>4.1*this.scale+n.size*.43)&&this.touching.delete(f)}let o=0;this.bodies=this.bodies.filter(f=>{if(f.since+=a*(1-u),f.vy||f.vx){if(f.x+=f.vx*a*u,f.y+=f.vy*a*u,f.move==="drift"&&!f.vx&&(f.x=Ce(f.origin.x+Math.sin((this.time-f.since)*2)*5,4,96)),f.y>108||f.x>107||f.x<-9)return!1}else Object.assign(f,qx(f,this.time));return t!=="movie"&&this.status==="playing"&&this.contact(f)?(f.role==="prize"&&this.spares>0&&(o++,this.spares--),!1):!0});for(let f=0;f<o;f++)this.spawn(this.prizes[this.score%this.prizes.length],this.location());(t==="dodge"||t==="movie")&&this.status==="playing"&&this.time+1e-7>=this.length&&(this.time=this.length,this.complete())}tick(a){if(!(!this.running||!Number.isFinite(a)||a<=0)){for(this.elapsed+=a;this.elapsed+1e-8>=1/60&&this.status==="playing";)this.elapsed-=1/60,this.update(1/60);this.status==="ending"&&this.s.finale&&(this.endingTime+=Math.max(0,this.elapsed),this.elapsed=0,this.endingTime>=$f(this.s.finale)&&this.skipEnding())}}};var at=De(Ua(),1);function oh(e,a,t){let[l,u,o,f,n,d,r,s,x,h]=t,m=Wl(e),L=(v,b)=>Math.round(v+m()*(b-v)),w=[],B=v=>w.push(v);function p(v,b,A=!1){let R=A?"radialGradient":"linearGradient";B(\`<\${R} id="\${v}" \${A?'cx=".28" cy=".21" r=".8"':'x1="0" y1="0" x2=".09" y2="1"'}>\`),b.forEach((H,ue)=>B(\`<stop stop-color="\${H}" offset="\${ue/(b.length-1)}"/>\`)),B(\`</\${R}>\`)}function i(v,b,A,R,C,H=1){B(\`<ellipse cx="\${v}" cy="\${b}" rx="\${A}" ry="\${R}" fill="\${C}" opacity="\${H}"/>\`)}function c(v,b,A=1){B(\`<path d="\${v}" fill="\${b}" opacity="\${A}"/>\`)}function g(v,b,A,R=1){B(\`<path d="\${v}" fill="none" stroke="\${b}" stroke-width="\${A}" opacity="\${R}" stroke-linecap="round" stroke-linejoin="round"/>\`)}function S(v,b,A=1,R=0,C=1){B(\`<g transform="translate(\${v} \${b}) rotate(\${R}) scale(\${A})" opacity="\${C}">\`)}let M=()=>B("</g>"),y="#fffdf2",D=a==="reef"?[u,l,f,s]:a==="rings"?[s,l,o,u]:[l,u,y];B('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1280" height="720"><defs>'),p("sky",D),p("rock",[f,o,s]),p("grass",[u,n,d]),p("cloud",[y,u,o],!0),p("sphere",[y,h,x,s],!0),p("pebble",[y,n,f,s],!0),p("dusk",[u,r,o]),p("mist",[y,l,o]),p("coral",[h,x,s]),B('<radialGradient id="halo"><stop stop-color="#fffce2" stop-opacity=".86"/><stop offset="1" stop-color="#fff5dc" stop-opacity="0"/></radialGradient></defs><rect width="1024" height="576" fill="url(#sky)"/>');function O(v,b,A){S(v,b,A/10),c("M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z",y),M()}function z(v,b,A,R){S(v,b,A,0,R),c("M-99 1 C-105 -20 -80 -39 -50 -32 C-46 -75 24 -76 34 -39 C61 -53 83 -33 84 -17 C113 -15 123 10 96 15 C29 24 -74 24 -99 1Z","url(#cloud)"),g("M-79 -23 Q-69 -30 -56 -27 M-40 -45 Q-23 -67 0 -56",y,5,.76),M()}function E(v,b,A,R){S(v,b,A),c("M-99 0 Q-89 39 -60 49 L-42 82 L-21 72 L-4 111 L20 82 L41 83 L63 43 Q93 34 99 0Z","url(#rock)"),c("M-80 5 L-42 82 L-34 15 L-5 110 L6 14 L38 82 L60 0Z",s,.2),i(0,-1,102,26,d),i(0,-8,104,26,"url(#grass)"),g("M-96 -12 Q-63 -43 45 -28",y,4,.77);for(let C of[-67,-44,56]){let H=L(25,57);g(\`M\${C} -14 v-\${H}\`,s,5),i(C,-H-14,19,H*.64,"url(#pebble)")}R?(i(6,4,27,8,l),c("M-12 3 Q-6 34 -9 130 L-3 120 L1 170 L8 102 L18 142 L23 10Z","url(#mist)",.84),g("M-1 12 V98 M12 29 V64",y,3,.8),z(0,147,.45,.7)):(c("M-23 -52 H21 V-6 Q0 0 -23 -6Z",y),c("M-31 -46 L-5 -80 L29 -46Z",x),i(-2,-26,6,7,o),g("M8 -65 v-26",s,3),c("M9 -91 l22 6 l-22 6Z",h)),M()}function Z(v,b,A){S(v,b,A,L(-28,-12)),i(0,0,178,174,"url(#halo)",.4),i(0,0,88,88,"url(#sphere)"),g("M-59 -45 Q-26 -77 22 -65",y,6,.44),g("M-78 -2 Q0 25 77 -2",y,11,.2),g("M-84 -24 C-210 -9 -215 39 0 38 C215 39 210 -9 84 -24",r,10,.96),g("M-93 -24 C-225 -8 -214 48 0 47 C214 48 225 -8 93 -24",y,2.1,.94),i(137,31,10,10,"url(#pebble)"),M()}function k(v,b,A,R){S(v,b,A,R);for(let[C,H]of[["M0 4 Q10 -64 -7 -117",19],["M3 -40 Q-53 -44 -40 -101",14],["M2 -70 Q42 -72 39 -126",14],["M-42 -72 Q-68 -72 -73 -104 M-7 -100 Q-22 -127 -9 -143 M37 -95 Q67 -99 63 -132",11]])g(C,"url(#coral)",H),g(C,y,2,.34);M()}if(a==="isles"){let v=L(398,619);i(v,118,190,190,"url(#halo)"),i(v,118,54,54,y);for(let b=0;b<10;b++)z(L(0,1024),L(50,340),L(21,87)/100,.6);E(L(90,165),L(146,197),L(76,99)/100,m()>.4),E(L(747,923),L(112,170),L(83,119)/100,!0),E(L(375,645),L(172,260),L(33,56)/100,!1);for(let b=0;b<7;b++)z(b*180,L(320,370),1.3,.81);c("M0 401 C250 275 600 425 1024 341 V576 H0Z","url(#mist)");for(let b=0;b<6;b++)z(b*220,L(426,510),1.8,.63);c("M-40 543 C56 280 919 290 1080 503 L1110 632 L-40 672Z","url(#rock)"),i(512,464,532,122,d),i(512,445,530,123,"url(#grass)");for(let b=0;b<80;b++){let A=L(80,944),R=L(380,516);i(A,R,L(2,10),2,y,.26)}z(57,517,1.3,.92),z(972,535,1.73,.98)}else if(a==="rings"){for(let A=0;A<174;A++){let R=L(0,1024),C=L(0,339);A%9===0?O(R,C,L(4,10)):i(R,C,1.2,1.2,y,L(35,95)/100)}for(let A=0;A<3;A++){let R=L(60,894),C=L(34,239);g(\`M\${R} \${C} l81 -42\`,y,2,.38),O(R,C,7)}let v=m()<.5;Z(v?213:811,L(117,182),L(87,125)/100),i(v?740:275,L(65,125),35,35,"url(#pebble)");let b=L(398,585);i(b,259,143,143,"url(#halo)"),i(b,259,53,53,"url(#cloud)");for(let A=0;A<3;A++){let R=300+A*38,C=L(-54,44);c(\`M0 \${R+C} Q204 \${R-64} 450 \${R+13} T1024 \${R-26} V600 H0Z\`,[o,f,"url(#dusk)"][A])}for(let A=0;A<18;A++){let R=L(0,1024),C=L(400,579),H=L(8,59);i(R,C,H,H*.23,y,.21),i(R,C-4,H,H*.23,s,.17)}for(let A=0;A<14;A++){let R=A%2?L(914,1014):L(0,109),C=L(407,580);S(R,C,L(30,126)/100,L(-29,29)),c("M-16 0 L-19 -78 L-3 -115 L22 -84 L16 2Z","url(#pebble)"),c("M-3 -115 L4 -83 L-3 -6 L-17 -77Z",y,.5),M()}}else{let v=L(284,752);i(v,6,350,281,"url(#halo)");for(let b=0;b<13;b++){let A=L(-230,230);c(\`M\${v+A} 0 h\${L(6,59)} L\${v+A*2+49} 455 L\${v+A*2-70} 412Z\`,y,.07)}for(let b=0;b<63;b++){let A=L(0,1024),R=L(2,42);i(A,R,L(12,70),L(1,5),y,.29)}for(let b=0;b<23;b++){let A=L(-20,1070),R=L(302,440),C=L(39,111);i(A,R+79,C,L(44,169),s,.35)}for(let b=0;b<9;b++){let A=L(10,1e3);S(A,L(110,270),L(23,62)/100,0,.44),c("M-34 0 Q-3 -32 25 -5 L47 -19 L46 15 L25 5 Q-4 26 -34 0Z",s),M()}c("M0 323 C270 413 708 249 1024 378 V576 H0Z","url(#grass)"),c("M0 430 C320 460 680 300 1024 442 V600 H0Z","url(#dusk)");for(let b=0;b<107;b++)i(L(1,1024),L(418,576),L(1,8),1.8,y,.39);for(let b=0;b<32;b++){let A=b%2?L(877,1020):L(4,143);S(A,L(399,576),L(40,160)/100,L(-32,32)),c("M0 4 C-47 -52 29 -101 -7 -192 C58 -113 -14 -76 19 0Z","url(#grass)"),M()}k(133,414,1,-14),k(900,370,.73,9),k(977,506,1.48,18),k(46,563,1.4,4);for(let b=0;b<24;b++){let A=b%2?L(846,1088):L(-10,188),R=L(451,603),C=L(17,64);i(A,R,C,C*.64,"url(#pebble)")}for(let b=0;b<29;b++){let A=L(25,999),R=L(40,411),C=L(3,14);i(A,R,C,C,y,.15),g(\`M\${A-C} \${R} a\${C} \${C} 0 0 1 \${C} -\${C}\`,y,1.6,.59)}}return B("</svg>"),w.join("")}var an=[["6ACFF2","FDECB8","77B6CC","5CB896","A8DE63","55AF67","FED498","347964","FF6969","FFEF94"],["FF9089","FFE6A2","E7958D","EDAD8D","FFD577","EE9868","FFE29B","9D4C61","F24D71","FFE3B3"],["3B3995","BD96EC","7869CB","6457A7","8B8BE4","6155AF","DBB5FE","393378","ED87D8","F9D565"],["88DAF1","EEFCEF","85BCD6","79BCD0","F8FEFF","A9D9F3","C5EAFF","338992","EC7283","FFFFFE"],["FFA7D2","FFE6E9","E5A5DC","C991DB","F7A7C4","EC759A","FFE1AB","915483","AC73DE","FFED9D"],["0D6E8F","88E4D8","5BAECE","338CA5","86DFB7","3ABA9B","B4F2DE","2B7183","FF9B8A","D9FF8C"]],ro=new Map;function fh(e,a="valley"){let t=a+"-"+e,l=ro.get(t);if(l)return l;let u=a==="valley"?Hx(e):oh(e,a,an[e%an.length].map(f=>"#"+f)),o="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(u);return ro.size>=38&&ro.delete(ro.keys().next().value),ro.set(t,o),o}function Hx(e){let a=e%an.length,[t,l,u,o,f,n,d,r,s,x]=an[a].map(k=>"#"+k),h=Wl(e),m=(k,v)=>Math.round(k+h()*(v-k)),L=a===2||a===5,w=a===3,B=m(281,345),p=[];function i(k){p.push(k)}let c=(k,v,b,A,R,C=1)=>i('<ellipse cx="'+k+'" cy="'+v+'" rx="'+b+'" ry="'+A+'" fill="'+R+'" opacity="'+C+'"/>'),g=(k,v)=>i('<path d="'+k+'" fill="'+v+'"/>'),S=(k,v,b)=>i('<path d="'+k+'" stroke="'+v+'" stroke-width="'+b+'" fill="none" stroke-linecap="round"/>'),M=(k,v,b)=>'<linearGradient id="'+k+'" x2="0" y2="1"><stop stop-color="'+v+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';i('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1280" height="720"><defs>'+M("sky",t,l)+M("lawn",f,n)+M("path",l,d)+M("water",l,t)+M("leaf",f,r)+M("branch",o,r)+'<radialGradient id="sun"><stop stop-color="'+x+'"/><stop offset="1" stop-color="'+x+'" stop-opacity="0"/></radialGradient><radialGradient id="puff" cx=".31" cy=".24" r=".78"><stop stop-color="'+l+'"/><stop offset=".5" stop-color="'+f+'"/><stop offset="1" stop-color="'+n+'"/></radialGradient><radialGradient id="blossom" cx=".26" cy=".2" r=".77"><stop stop-color="'+l+'"/><stop offset="1" stop-color="'+s+'"/></radialGradient></defs><rect width="1024" height="576" fill="url(#sky)"/>');let y=m(240,799),D=m(78,177),O=m(33,68);if(c(y,D,O*3.2,O*3.2,"url(#sun)",.67),c(y,D,O,O,L?"#FFF4D7":"#FFF7BC"),L)for(let k=0;k<95;k++){let v=m(0,1024),b=m(8,280);k%10===0?g(\`M\${v} \${b-7} q0 7 6 7 q-6 0 -6 7 q0 -7 -6 -7 q6 0 6 -7\`,"#ffffff"):c(v,b,m(1,2),1.5,"#FFFAEF",.73)}else for(let k=0;k<7;k++){let v=m(35,980),b=m(48,217),A=m(12,29);i('<g opacity=".68">'),c(v,b,A*2.1,A*.59,"white"),c(v-A*.65,b-A*.42,A,A*.73,"white"),c(v+A*.23,b-A*.51,A*.91,A,"white"),c(v+A,b,A*1.24,A*.61,"white"),i("</g>")}for(let k=-1;k<10;k++){let v=k*135+m(-20,34),b=m(136,264),A=m(71,162),R=v-A;g(\`M\${R} 357 Q\${v-22} \${b-34} \${v} \${b} Q\${v+30} \${b-7} \${v+A} 357Z\`,u),(w||e%3===1)&&g(\`M\${v-36} \${b+22} Q\${v-14} \${b-22} \${v} \${b} Q\${v+15} \${b-5} \${v+26} \${b+25} L\${v+4} \${b+18} l-16 12 -10 -11Z\`,l)}for(let k=0;k<15;k++)c(79*k,B+19,m(65,190),m(39,95),o);i(\`<rect y="\${B}" width="1024" height="\${575-B+1}" fill="url(#water)"/>\`);for(let k=0;k<44;k++){let v=m(B+6,B+65);c(m(0,1024),v,m(5,35),1.9,"white",.42)}let z=m(230,740);if(g(\`M0 \${B-12} Q\${z} \${B+135} 1024 \${B-13} V576 H0Z\`,"url(#lawn)"),h()>.35){let k=m(425,735),v=m(309,713);g(\`M\${k} \${B+56} C\${k+129} \${B+118} \${v-194} 479 \${v-136} 576 H\${v+142} C\${v-37} 479 \${k+188} \${B+118} \${k+14} \${B+56}Z\`,"url(#path)")}function E(k,v,b,A){if(i(\`<g transform="translate(\${k} \${v}) scale(\${b})">\`),c(0,0,38,8,r,.33),S("M0 0 Q5 -47 -2 -90",r,13),A){S("M1 -53 q16 -7 22 -23",r,6),c(1,-95,47,62,"url(#puff)"),c(-26,-82,29,28,"url(#puff)"),c(27,-78,27,36,"url(#puff)");for(let R=0;R<5;R++)c(m(-32,32),m(-116,-72),6,7,s)}else for(let R=0;R<3;R++){let C=-30-33*R,H=46-8*R;g(\`M\${-H} \${C} q\${H} 23 \${H*2} 0 Q0 \${C-145} \${-H} \${C}Z\`,w&&R%2===0?"url(#puff)":"url(#leaf)")}i("</g>")}let Z=h()>.5&&!w;for(let k=0;k<2;k++){for(let v=0;v<7;v++){let b=k?1024-m(0,231):m(0,231);E(b,B+m(24,65),m(26,81)/100,Z)}E(k?m(916,1020):m(4,124),B+m(72,133),m(121,185)/100,Z)}for(let k=0;k<100;k++){let v=m(0,1024),b=m(B+77,580);v>188&&v<837&&b<510||c(v,b,m(2,11),m(1,3),l,.3)}for(let k=0;k<23;k++){let v=k%2===0?m(-5,192):m(848,1038),b=m(424,589),A=m(4,15);if(h()<.45)c(v,b,A*2,A*1.7,"url(#puff)");else{S(\`M\${v} \${b} q-3 -9 2 \${-2*A}\`,r,3);for(let R=0;R<5;R++)c(v+2+A*Math.cos(1.257*R),b-2*A+A*Math.sin(1.257*R),A*.8,A*.8,"url(#blossom)");c(v+2,b-2*A,A*.69,A*.69,x)}}return i("</svg>"),p.join("")}var G=De(ya(),1);function tn(e,a,t){return e.startsWith("@")?a.find(l=>l.id===e.slice(1))?.image||ga("momo",t):ga(e,t)}var Fx=(0,at.memo)(function({scene:a,pictures:t,still:l=!1}){let u=a,o=u.weather,f=o==="rain"?32:o==="spark"||o==="snow"||o==="night"?23:o==="bubble"?17:0;return(0,G.jsxs)("div",{className:"story-set set-"+u.place+" sky-"+o+(l?" set-still":""),"aria-hidden":!0,style:u.place==="paper"?{background:u.paper}:void 0,children:[u.place!=="paper"&&(0,G.jsx)("img",{src:u.place==="dream"?fh(u.terrain??u.seed,u.biome):ga("set-"+u.place,t),alt:"",draggable:!1}),u.painting&&(0,G.jsx)("img",{src:u.painting,alt:"",draggable:!1}),(0,G.jsx)("div",{className:"set-light"}),!l&&Array.from({length:f},(n,d)=>(0,G.jsx)("i",{style:{left:(d*17+u.seed%13)%99+"%",top:o==="rain"||o==="snow"?"-5%":(d*43+18)%94+"%",animationDelay:-(d*.624)+"s",animationDuration:(o==="rain"?.68:o==="snow"?4:o==="bubble"?6:3)+d*7%5*.21+"s"}},d))]})});function Nx(e){let a=(0,at.useRef)(null),t=(0,at.useRef)(null),[l,u]=(0,at.useState)();function o(f,n){if(!e)return{};let d=r=>Kf(a.current,r.clientX,r.clientY);return{onPointerDown(r){if(r.stopPropagation(),!r.isPrimary)return;r.currentTarget.setPointerCapture(r.pointerId);let s=d(r);t.current={id:f,...s,offsetX:n.x-s.x,offsetY:n.y-s.y}},onPointerMove(r){let s=t.current;if(!s||s.id!==f||!r.isPrimary)return;let x=d(r);Math.hypot(x.x-s.x,x.y-s.y)<.75&&!s.pt||(s.pt={x:Math.max(5,Math.min(95,Math.round((x.x+s.offsetX)*10)/10)),y:Math.max(10,Math.min(90,Math.round((x.y+s.offsetY)*10)/10))},u({id:f,...s.pt}))},onPointerUp(r){if(!r.isPrimary)return;let s=t.current;s?.id===f&&s.pt&&e.move(f,s.pt),t.current=null,u(void 0)},onPointerCancel(){t.current=null,u(void 0)},onClick(r){r.stopPropagation(),e.select(f)},onKeyDown(r){r.key.startsWith("Arrow")&&(r.preventDefault(),e.move(f,{x:Math.max(5,Math.min(95,n.x+(r.key==="ArrowLeft"?-2:r.key==="ArrowRight"?2:0))),y:Math.max(10,Math.min(90,n.y+(r.key==="ArrowUp"?-3:r.key==="ArrowDown"?3:0)))}))}}}return{surface:a,ghost:l,drag:o}}function nh({scene:e,actors:a,pictures:t,edit:l,director:u,paused:o=!1,children:f}){let{surface:n,ghost:d,drag:r}=Nx(l),s=u?.ending,x=s?.hero||(u&&e.mode==="movie"?so(e,"",u.time):u?.frame),h=u&&e.mode==="movie"?e.steps[u.frame.index].actor:null,m=s&&e.finale?.sky||u?.sky||e.weather,L=s&&e.finale?.place||e.place,w=(0,at.useMemo)(()=>m===e.weather&&L===e.place?e:{...e,place:L,weather:m,painting:L===e.place?e.painting:""},[m,L,e]),B=u&&u.spokenUntil>u.time?u.speech:e.mode!=="movie"?x?.line:"",p=a.find(C=>C.id===e.hero)||a[0],i=l&&l.beat!==void 0&&e.mode==="movie",c=u?u.bodies:e.objects,g=u&&!o&&u.status==="playing"&&e.mode!=="movie";function S(C){g&&C.isPrimary&&u.aimAt(Kf(C.currentTarget,C.clientX,C.clientY))}let M=(C,H)=>d?.id===H?d:C,y=u&&Math.hypot(u.input.x,u.input.y)>0||u?.aim,D=M(x||e.start,"hero"),O=u?(e.mode==="movie"?15:12)*u.scale:15,z=u?.log[0],E=u&&z?u.time-z.at:20,Z=!s&&E<.9&&z?.kind==="prize",k=l?"\\u7F16\\u8F91\\u821E\\u53F0 \\xB7 "+Zf[e.place]:"\\u6545\\u4E8B\\u821E\\u53F0 \\xB7 "+Zf[L];function v(C,H,ue,Oe,Ue,Ia,F){let K=H==="hero"?O:Ue,qe=M(Oe,C),Te={top:qe.y+"%",left:qe.x+"%",width:K+"%",zIndex:l?.selected===C?170:H==="hero"?130:H==="decoration"?4:10+Math.round(Oe.y)},tt="scene-piece piece-"+H+(h===C&&!s?" in-spotlight":"")+(C===e.meet&&!s?" meet-target":"")+(l?.selected===C?" piece-active":""),el=(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)("img",{src:Ia,alt:"",draggable:!1}),F,e.meet===C&&!s&&(0,G.jsx)("b",{className:"meet-tag",children:l?ue:"\\u6765\\u627E\\u6211"})]});return g&&e.mode==="explore"&&H!=="hero"&&e.magic?.some(za=>za.enabled&&za.when==="tap"&&(!za.object||za.object===C))?(0,G.jsxs)("button",{className:tt+" interactive-piece",style:Te,"aria-label":"\\u70B9\\u4E00\\u4E0B"+ue,onPointerDown:za=>za.stopPropagation(),onClick:()=>{u?.tap(C),C===e.meet&&u?.aimAt(Oe)},children:[el,(0,G.jsx)("b",{className:"touch-badge",children:"\\u2726"})]},C):l?(0,G.jsx)("button",{type:"button",className:tt,style:Te,"aria-label":ue,...r(C,Oe),children:el},C):(0,G.jsx)("span",{className:tt,style:Te,"aria-label":ue,children:el},C)}function b(C){if(s&&C.id!==e.finale?.friend&&(C.role==="prize"||C.role==="danger"))return null;let H=e.mode==="movie"?"decoration":C.role;if(s?.friend&&e.finale?.friend===C.id){let ue=s.friend;return(0,G.jsx)("div",{className:"support-cast ending-friend",style:{"--rotation":ue.angle+"deg"},children:v(C.id,"friend",Ra(C.source,a),ue,C.size,tn(C.source,a,t),ue.pose==="sleep"?(0,G.jsx)("b",{className:"sleep-pop",children:"Z z z"}):void 0)},C.id)}if(u&&e.mode==="movie"&&e.steps.some(ue=>ue.actor===C.id)){let ue=so(e,C.id,u.time);return(0,G.jsx)("div",{className:"support-cast",style:{"--rotation":ue.angle+"deg"},children:v(C.id,H,Ra(C.source,a),ue,C.size,tn(C.source,a,t),ue.pose==="sleep"?(0,G.jsx)("b",{className:"sleep-pop",children:"Z z z"}):void 0)},C.id)}return v(C.id,H,Ra(C.source,a),C,C.size,tn(C.source,a,t),C.role==="friend"&&C.line&&(!u||e.mode==="movie"||e.mode==="explore")?(0,G.jsx)("b",{className:"scene-pop",children:C.line}):void 0)}let A=i?e.steps[l.beat]:void 0,R=e.objects.find(C=>C.id===A?.actor);return(0,G.jsxs)("div",{className:"canvas-stage"+(l?" stage-design":"")+(g?" stage-live":"")+(o?" stage-paused":""),"aria-label":k,ref:n,"data-ending":s?e.finale?.action:void 0,"data-hero-x":D.x.toFixed(2),"data-hero-y":D.y.toFixed(2),onPointerDown:C=>{g&&(C.currentTarget.setPointerCapture(C.pointerId),S(C))},onPointerMove:C=>{C.currentTarget.hasPointerCapture(C.pointerId)&&S(C)},onClick:C=>{l&&(l.place?l.place(Kf(C.currentTarget,C.clientX,C.clientY)):l.select(""))},children:[(0,G.jsx)(Fx,{scene:w,pictures:t}),s?.house&&(0,G.jsx)("img",{src:ga("hut",t),className:"finale-hut",alt:"\\u56DE\\u5BB6\\u7684\\u5C0F\\u6728\\u5C4B",style:{left:s.house.x+"%",top:s.house.y+"%",opacity:s.house.fade,scale:.72+.28*s.house.fade}}),c.map(b),s?.linked&&s.friend&&(0,G.jsxs)("svg",{className:"joining-hands","aria-label":"\\u624B\\u62C9\\u624B",viewBox:"0 0 160 90",children:[(0,G.jsx)("path",{d:"M "+D.x*1.6+" "+(D.y+3)*.9+" Q "+(D.x+s.friend.x)*.8+" "+(D.y+10)*.9+" "+s.friend.x*1.6+" "+(s.friend.y+3)*.9,stroke:"#ffdb91",strokeWidth:"2",strokeLinecap:"round",fill:"none"}),(0,G.jsx)("circle",{cx:(D.x+s.friend.x)*.8,cy:(D.y+s.friend.y+12)*.45,r:"1.7",fill:"#fff3c7"})]}),s?.hearts&&s.friend&&[0,1,2].map(C=>(0,G.jsx)("img",{className:"duet-heart",alt:"",src:ga("heart",t),style:{left:(D.x+s.friend.x)/2+(C-1)*5+"%",top:Math.max(6,(D.y+s.friend.y)/2-19-(C===1?6:0)+Math.sin(s.p*17+C*2)*2)+"%",width:(C===1?5:3.2)+"%",rotate:(C-1)*21+"deg"}},C)),i&&(0,G.jsxs)("svg",{viewBox:"0 0 160 90",className:"scene-path","aria-hidden":!0,children:[e.steps.map((C,H)=>(0,G.jsx)("polyline",{points:[en(e,H),...C.path||[],C].map(ue=>[ue.x*1.6,ue.y*.9].join(",")).join(" "),stroke:C.actor?"#ffe877":"#ffffff",opacity:C===A?1:.65,strokeDasharray:"1.2 1.3",strokeWidth:".6",fill:"none"},H)),e.steps.map((C,H)=>(0,G.jsxs)("g",{children:[(0,G.jsx)("circle",{r:"2.2",fill:"#7448f1",cx:C.x*1.6,cy:C.y*.9}),(0,G.jsx)("text",{x:C.x*1.6,y:C.y*.9+.8,fontSize:2.6,textAnchor:"middle",fill:"white",children:H+1})]},H))]}),A&&v("beat","mark","\\u52A8\\u4F5C\\u7EC8\\u70B9",A,9,tn(R?.source||"@"+e.hero,a,t),(0,G.jsx)("b",{children:"\\u7EC8\\u70B9"})),(s&&e.finale?.rainbow||Z&&e.effect==="rainbow"||u&&u.rainbow>u.time)&&(0,G.jsx)("span",{className:"scene-rainbow"}),(0,G.jsx)("div",{className:"scene-actor"+(y?" running":"")+(u?.invincible&&z?.kind==="danger"?" invincible":""),style:{"--angle":(x?.angle||0)+"deg","--lean":1+(x?.lean||0)},children:v("hero","hero","\\u4E3B\\u89D2 "+p.name,D,O,p.image||ga("momo",t),(0,G.jsxs)(G.Fragment,{children:[!s&&u&&u.protection>u.time&&(0,G.jsx)("span",{className:"protection"}),x?.pose==="sleep"&&(0,G.jsx)("b",{className:"sleep-pop",children:"Z z z"}),l&&(0,G.jsx)("b",{className:"hero-tag",children:p.name})]}))}),!s&&B&&(0,G.jsx)("span",{className:"scene-say",style:{top:Math.max(2,D.y-24)+"%",left:Gx(D.x,15)+"%"},children:B}),Z&&Array.from({length:9},(C,H)=>(0,G.jsx)("img",{className:"pick-particle",alt:"",src:ga(e.effect==="hearts"?"heart":"star",t),style:{left:z.x+Math.cos(H*2.4)*E*17+"%",top:z.y+Math.sin(H*2.4)*E*18-12*E+"%",opacity:1-E/.9,transform:"rotate("+E*185+"deg)"}},z.at+"-"+H)),f]})}function Gx(e,a){return Math.min(100-a,Math.max(a,e))}var T=De(ya(),1),_x={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"};function dh({story:e,actors:a,title:t,pictures:l,index:u=0,edit:o,embedded:f,previewEnding:n}){let[d,r]=(0,ua.useState)(u),[s,x]=(0,ua.useState)(()=>{let F=new io(e.scenes[u],o?eh(e,u):[]);return n&&F.previewEnding(),F}),[h,m]=(0,ua.useState)(n?"playing":"ready"),[L,w]=(0,ua.useState)(!1),[B,p]=(0,ua.useState)([]),[,i]=(0,ua.useState)(0),c=(0,ua.useRef)(null),g=(0,ua.useRef)(null),S=s.s,M=S.mode==="movie",y=M?S.objects.find(F=>F.id===S.steps[s.frame.index].actor):void 0,D=S.mode==="explore",O=D&&!!S.meet,z=s.status==="ending",E=D&&!!S.goal?.trim(),Z=e.scenes.find(F=>F.id===s.passage),k=n?[]:s.passage?Z?[{label:"\\u7A7F\\u8FC7\\u4F20\\u9001\\u95E8 \\xB7 "+Z.title,to:Z.id}]:[]:Ys(e,d),v=h==="playing"&&s.running;function b(F,K=!1,qe=[]){r(F);let Te=new io(e.scenes[F],qe);n&&Te.previewEnding(),x(Te),m(K||n?"playing":"ready"),g.current?.focus({preventScroll:!0})}function A(F){let K=c.current;if(!K)return;K.state==="suspended"&&K.resume().catch(()=>{});let qe=K.createOscillator(),Te=K.createGain();qe.frequency.value=F,qe.type="sine",Te.gain.setValueAtTime(.001,K.currentTime),Te.gain.exponentialRampToValueAtTime(.067,K.currentTime+.016),Te.gain.exponentialRampToValueAtTime(.001,K.currentTime+.27),qe.connect(Te),Te.connect(K.destination),qe.start(),qe.stop(K.currentTime+.29)}function R(){m("playing"),g.current?.focus({preventScroll:!0}),L&&A(522)}function C(){p([]),b(0)}(0,ua.useEffect)(()=>(g.current?.focus({preventScroll:!0}),()=>{c.current?.close()}),[]),(0,ua.useEffect)(()=>{if(!v)return;let F=new Set,K=()=>{F.clear(),s.input={x:0,y:0}},qe=()=>{K(),s.running&&m("paused")},Te=()=>{document.hidden&&qe()},tt=va=>{if(va.key==="Escape"){qe();return}if(va.altKey||va.ctrlKey||va.metaKey||M||s.status==="ending")return;let al=_x[va.key];al&&(va.preventDefault(),va.type==="keydown"?F.add(al):F.delete(al),s.input={x:Number(F.has("right"))-Number(F.has("left")),y:S.mode==="catch"?0:Number(F.has("down"))-Number(F.has("up"))})},el=performance.now(),mo=0;function za(va){let al=(va-el)/1e3;if(al>=1/40){let ph=s.log;if(el=va,s.tick(Math.min(al,.1)),L&&ph!==s.log&&A(s.log[0].kind==="danger"?214:550+s.score*36),i(hh=>hh+1),!s.running){L&&A(s.status==="won"?1032:170);return}}mo=requestAnimationFrame(za)}return mo=requestAnimationFrame(za),window.addEventListener("keydown",tt),window.addEventListener("keyup",tt),window.addEventListener("blur",K),document.addEventListener("visibilitychange",Te),()=>{K(),cancelAnimationFrame(mo),window.removeEventListener("keydown",tt),window.removeEventListener("keyup",tt),window.removeEventListener("blur",K),document.removeEventListener("visibilitychange",Te)}},[s,v,L,M,S.mode]);let H=s.status==="won",ue=h==="end"||H&&!k.length,Oe=M||S.mode==="dodge",Ue=E&&s.unlocked?"\\u5DF2\\u7ECF\\u62FF\\u5230\\u300C"+S.goal.trim()+"\\u300D\\uFF0C\\u53EF\\u4EE5\\u7EE7\\u7EED\\u63A2\\u7D22\\u6216\\u51FA\\u53D1":$p(S,a),Ia=M?"\\u4F1A\\u6309\\u53F0\\u8BCD\\u548C\\u52A8\\u4F5C\\u81EA\\u52A8\\u64AD\\u653E":O?"\\u70B9\\u4F19\\u4F34\\uFF0C\\u8BA9\\u4E3B\\u89D2\\u8D70\\u8FC7\\u53BB\\uFF0C\\u4E5F\\u53EF\\u4EE5\\u6309\\u65B9\\u5411\\u952E\\u79FB\\u52A8":D?"\\u70B9\\u53D1\\u5149\\u7684\\u9053\\u5177\\uFF0C\\u70B9\\u7A7A\\u5730\\u8BA9\\u4E3B\\u89D2\\u79FB\\u52A8":S.mode==="catch"?"\\u5728\\u821E\\u53F0\\u4E0A\\u5DE6\\u53F3\\u6ED1\\u52A8\\uFF0C\\u6216\\u6309\\u5DE6\\u53F3\\u65B9\\u5411\\u952E":"\\u70B9\\u51FB\\u76EE\\u6807\\u3001\\u62D6\\u52A8\\uFF0C\\u6216\\u6309\\u65B9\\u5411\\u952E\\u79FB\\u52A8";return(0,T.jsxs)("div",{className:"story-theater"+(f?" embedded-theater":""),ref:g,tabIndex:-1,children:[(0,T.jsxs)("div",{className:"screen-tools",children:[o&&(0,T.jsxs)("button",{onClick:()=>o(d),children:[(0,T.jsx)(to,{size:17}),"\\u56DE\\u53BB\\u521B\\u4F5C"]}),(0,T.jsx)("b",{children:t}),(0,T.jsx)("i",{}),window.AudioContext&&(0,T.jsx)("button",{onClick:()=>{L||(c.current??(c.current=new AudioContext),A(632)),w(!L)},"aria-label":L?"\\u5173\\u95ED\\u58F0\\u97F3":"\\u5F00\\u542F\\u58F0\\u97F3",children:L?(0,T.jsx)(oo,{size:19}):(0,T.jsx)(fo,{size:19})}),(0,T.jsxs)("button",{onClick:C,"aria-label":"\\u4ECE\\u5934\\u518D\\u6765",children:[(0,T.jsx)($t,{size:17}),(0,T.jsx)("span",{children:"\\u4ECE\\u5934\\u518D\\u6765"})]}),s.running&&h!=="ready"&&(0,T.jsxs)("button",{onClick:()=>v?m("paused"):R(),"aria-label":v?"\\u6682\\u505C":"\\u7EE7\\u7EED\\u64AD\\u653E",children:[v?(0,T.jsx)(lo,{size:16}):(0,T.jsx)(Wt,{size:16}),(0,T.jsx)("span",{children:v?"\\u6682\\u505C":"\\u7EE7\\u7EED"})]})]}),(0,T.jsxs)("div",{className:"show-frame",children:[(0,T.jsxs)("div",{className:"scene-info",children:[(0,T.jsxs)("strong",{children:[(0,T.jsxs)("small",{children:["\\u7B2C ",d+1," \\u5E55"]}),S.title]}),(0,T.jsxs)("div",{children:[s.slowUntil>s.time&&(0,T.jsx)("span",{children:"\\u6162\\u52A8\\u4F5C"}),!M&&S.objects.some(F=>F.role==="danger")&&(0,T.jsxs)("span",{className:"lives",children:[(0,T.jsx)(Jl,{size:17,fill:"currentColor"}),s.hp]}),O?(0,T.jsxs)("span",{className:"goal-stat",children:[(0,T.jsx)(Jl,{size:17,fill:"#f67599",color:"#f67599"}),s.unlocked?"\\u76F8\\u9047\\u5566":"\\u627E\\u4F19\\u4F34"]}):D?(0,T.jsxs)("span",{className:"goal-stat","aria-label":"\\u80CC\\u5305\\u6570\\u91CF",children:[(0,T.jsx)(Zl,{size:17})," ",s.bag.size]}):(0,T.jsx)("span",{className:"goal-stat","aria-label":Oe?"\\u5269\\u4F59\\u65F6\\u95F4":"\\u5DF2\\u83B7\\u5F97",children:Oe?s.seconds+" \\u79D2":(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(uo,{size:18,fill:"#ffb72b",color:"#ffb72b"}),s.score," / ",S.target]})})]})]}),(0,T.jsx)(nh,{scene:S,actors:a,pictures:l,director:s,paused:!v}),D&&!O||s.bag.size>0?(0,T.jsxs)("div",{className:"story-bag","aria-label":"\\u6211\\u7684\\u80CC\\u5305",children:[(0,T.jsx)(Zl,{size:16}),"\\u6211\\u7684\\u80CC\\u5305",o&&d===u&&u>0&&s.initialBag.length>0&&!B.length&&(0,T.jsx)("small",{children:"\\u5355\\u5E55\\u8BD5\\u73A9\\uFF0C\\u5DF2\\u501F\\u5230\\u524D\\u9762\\u7684\\u5B9D\\u8D1D"}),s.bag.size===0?(0,T.jsx)("small",{children:"\\u8FD8\\u7A7A\\u7740\\u5462"}):[...s.bag].map(F=>(0,T.jsx)("span",{children:F},F))]}):(0,T.jsx)("div",{className:"scene-progress",children:(0,T.jsx)("i",{style:{width:100*(s.ending?.p??(O?s.unlocked?1:0:Oe?s.time/s.length:s.score/S.target))+"%"}})}),(0,T.jsx)("div",{className:"screen-below","aria-live":"polite",children:v&&z?(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("div",{children:[(0,T.jsx)("strong",{children:S.finish||Qs(S,a)}),(0,T.jsx)("small",{children:Qs(S,a)})]}),(0,T.jsxs)("button",{onClick:()=>{s.skipEnding(),i(F=>F+1)},children:["\\u8DF3\\u8FC7\\u7ED3\\u5C3E",(0,T.jsx)(Kl,{size:18})]})]}):v?(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("strong",{children:[y&&(0,T.jsx)("span",{className:"speaker-label",children:Ra(y.source,a)}),M?s.frame.line||S.intro:Ue]}),!M&&(0,T.jsx)("small",{children:Ia}),D&&!O&&(0,T.jsxs)("button",{className:"screen-go",disabled:!s.unlocked,onClick:()=>{s.finishExploring(),i(F=>F+1)},children:[E?s.unlocked?"\\u5B8C\\u6210\\u4EFB\\u52A1":"\\u8FD8\\u7F3A\\u4E00\\u4EF6\\u5B9D\\u8D1D":"\\u63A2\\u7D22\\u5B8C\\u4E86",(0,T.jsx)(jl,{size:17})]}),M&&(0,T.jsxs)("button",{onClick:()=>{s.tick(s.length-s.time+1e-4),i(F=>F+1)},children:["\\u8DF3\\u5230\\u5E55\\u5C3E",(0,T.jsx)(Kl,{size:18})]})]}):h==="ready"?(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("div",{children:[(0,T.jsx)("strong",{children:S.intro||Ue}),(0,T.jsxs)("small",{children:[S.intro?Ue+" \\xB7 ":"",Ia]})]}),(0,T.jsxs)("button",{className:"screen-go",onClick:R,children:[(0,T.jsx)(Wt,{size:16,fill:"currentColor"}),M?"\\u64AD\\u653E\\u52A8\\u753B":O?"\\u51FA\\u53D1\\u627E\\u4F19\\u4F34":D?"\\u5F00\\u59CB\\u63A2\\u7D22":"\\u5F00\\u59CB\\u6E38\\u620F"]})]}):h==="paused"?(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("div",{children:[(0,T.jsx)("strong",{children:"\\u6682\\u505C\\u4E00\\u4E0B"}),(0,T.jsx)("small",{children:Ia})]}),(0,T.jsxs)("button",{className:"screen-go",onClick:R,children:["\\u7EE7\\u7EED",(0,T.jsx)(Wt,{size:16})]})]}):H?(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("div",{className:"won-text",children:[(0,T.jsxs)("strong",{children:[(0,T.jsx)(kt,{size:17})," ",S.finish||"\\u4F60\\u505A\\u5230\\u4E86\\uFF01"]}),(0,T.jsx)("small",{children:ue?"\\u6545\\u4E8B\\u7ED3\\u675F \\xB7 "+[...B,S.title].join(" \\u2192 "):k.length>1?"\\u63A5\\u4E0B\\u6765\\u7531\\u4F60\\u51B3\\u5B9A":"\\u8FD9\\u4E00\\u5E55\\u5B8C\\u6210\\u5566"})]}),(0,T.jsx)("div",{className:"route-choices",children:ue?(0,T.jsxs)("button",{onClick:C,className:"screen-go",children:[(0,T.jsx)($t,{size:16}),"\\u518D\\u73A9\\u4E00\\u6B21"]}):k.map((F,K)=>(0,T.jsxs)("button",{className:"screen-go",onClick:()=>{let qe=e.scenes.findIndex(Te=>Te.id===F.to);if(qe<0){m("end");return}p([...B,S.title]),b(qe,!1,[...s.bag])},children:[F.label,(0,T.jsx)(jl,{size:17})]},K))})]}):(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("div",{children:[(0,T.jsx)("strong",{children:"\\u518D\\u6765\\u4E00\\u6B21\\u5C31\\u66F4\\u719F\\u7EC3\\u5566\\uFF01"}),(0,T.jsxs)("small",{children:[S.mode==="dodge"?"\\u575A\\u6301\\u4E86 "+Math.floor(s.time)+" \\u79D2":"\\u5DF2\\u7ECF\\u6536\\u5230\\u4E86 "+s.score+" \\u4E2A\\u5B9D\\u7269","\\uFF0C\\u8BD5\\u7740\\u7ED5\\u5F00\\u7EA2\\u5708\\u3002"]})]}),(0,T.jsxs)("button",{className:"screen-go",onClick:()=>b(d,!0,s.initialBag),children:[(0,T.jsx)($t,{size:17}),"\\u518D\\u8BD5\\u4E00\\u6B21"]})]})}),!!s.activated.length&&o&&(0,T.jsxs)("div",{className:"fired-rules",children:["\\u521A\\u521A\\u89E6\\u53D1 \\xB7"," ",s.activated.slice(0,3).map(F=>"\\u6CD5\\u5219 "+(1+(S.magic||[]).findIndex(K=>K.id===F.id))+" ("+F.at.toFixed(1)+" \\u79D2)").join(" \\xB7 ")]}),(0,T.jsx)("div",{className:"show-track","aria-label":"\\u6545\\u4E8B\\u8FDB\\u5EA6",children:e.scenes.map((F,K)=>(0,T.jsxs)("span",{"aria-current":K===d?"step":void 0,children:[K+1," \\xB7 ",Jp[F.mode]]},F.id))})]})]})}var Me=De(ya(),1);function sh({world:e,pictures:a,title:t,embedded:l=!1}){let u=e.rules,[o,f]=(0,co.useState)(()=>new eo(e)),[n,d]=(0,co.useState)(1),[r,s]=(0,co.useState)("momo"),[,x]=(0,co.useState)(0);return e.mode==="story"&&e.story?(0,Me.jsx)(dh,{story:e.story,actors:e.things,pictures:a,title:t,embedded:l}):(0,Me.jsxs)("div",{className:"universe stand "+(l?"shared-world":""),children:[(0,Me.jsx)(Xp,{theme:o.theme,pics:a}),(0,Me.jsxs)("div",{className:"stand-head",children:[(0,Me.jsx)("strong",{children:t}),(0,Me.jsx)("button",{onClick:()=>d(n?0:1),children:n?"\\u6682\\u505C":"\\u7EE7\\u7EED"}),(0,Me.jsx)("button",{onClick:()=>f(new eo(e)),children:"\\u91CD\\u65B0\\u5F00\\u59CB"})]}),(0,Me.jsx)("div",{className:"stage-zone",children:(0,Me.jsx)(Qp,{sim:o,speed:n,selected:r,choose:s,refresh:()=>x(h=>h+1),pics:a})}),(0,Me.jsxs)("div",{className:"stand-controls",children:[(0,Me.jsx)("p",{children:o.warn||o.log[0]?.message||"\\u70B9\\u4E00\\u4E0B\\u5C9B\\u4E0A\\u7684\\u4F19\\u4F34\\uFF0C\\u8BD5\\u8BD5\\u4E16\\u754C\\u7684\\u6CD5\\u5219\\u3002"}),(0,Me.jsxs)("div",{children:[[["candy","\\u7CD6\\u679C\\u96E8"],["carrot","\\u80E1\\u841D\\u535C"],["home","\\u56DE\\u5BB6"],["rain","\\u4E0B\\u96E8"],["mushroom","\\u8611\\u83C7"],["night","\\u591C\\u665A"],["day","\\u767D\\u5929"]].map(([h,m])=>(0,Me.jsx)("button",{onClick:()=>{o.do(h,r),d(1),x(L=>L+1)},children:m},h)),(0,Me.jsxs)("details",{children:[(0,Me.jsx)("summary",{children:"\\u6CD5\\u5219\\u4E4B\\u4E66"}),u.filter(h=>h.enabled).map(h=>(0,Me.jsx)("button",{onClick:()=>{o.execute(h),d(1),x(m=>m+1)},children:Vs(h)},h.id))]})]})]})]})}var mh=De(ya(),1),rh=JSON.parse(document.getElementById("island-config").textContent),ch=[];rulesForIsland((e,a,t,l,u,o)=>ch.push({when:e,then:a,target:t,seconds:l,id:u,enabled:o}));var Px={...rh.world,rules:ch};(0,ih.createRoot)(document.getElementById("root")).render((0,mh.jsx)(sh,{world:Px,pictures:rh.pictures,title:document.title}));})();
`,y=`.universe {
  position: relative;
  height: 100dvh;
  min-height: 320px;
  overflow: hidden;
  background: #d7f0ff;
  isolation: isolate;
  color: #32304a;
  font-family: Nunito, 'PingFang SC', system-ui, sans-serif;
}
.universe * {
  box-sizing: border-box;
}
.universe button {
  cursor: pointer;
}
.sky-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: -3;
  background: linear-gradient(180deg, #abdfff 0%, #d1efff 56%, #f0f8ff);
  transition: background 0.65s;
}
.sky-layer.theme-sunset {
  background: linear-gradient(#ffb7af, #ffdfb4 65%, #f9d5ec);
}
.sky-layer.theme-night {
  background: linear-gradient(#202c67, #675c9c 60%, #c4b8f5);
}
.sky-noise {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 42% 72%, #ffffff82, transparent 58%);
}
.orbital-sun {
  position: absolute;
  left: 13%;
  top: 15.5%;
  width: clamp(54px, 7vw, 105px);
  aspect-ratio: 1;
  border-radius: 100%;
  background: linear-gradient(#fff9bc, #ffde81);
  box-shadow:
    0 0 0 0.9vw #fffddd47,
    0 0 0 2.2vw #fffdd927,
    0 0 50px #fff3cc;
}
.theme-night .orbital-sun {
  background: #fffee3;
  box-shadow:
    0 0 44px #fffac360,
    0 0 0 9px #fff5b422;
}
.bg-puff {
  position: absolute;
  filter: brightness(1.09) drop-shadow(4px 10px 12px #669ece22);
  opacity: 0.86;
  animation: cloud-move 16s ease-in-out infinite alternate;
}
.bg-puff.p0 {
  width: 20%;
  bottom: 8%;
  left: -6%;
}
.bg-puff.p1 {
  width: 15%;
  bottom: 19%;
  right: -2%;
  animation-delay: -6s;
}
.bg-puff.p2 {
  width: 11%;
  top: 21%;
  left: 10%;
  animation-delay: -3s;
}
.bg-puff.p3 {
  width: 12%;
  top: 17%;
  left: 56%;
  animation-delay: -9s;
}
.bg-puff.p4 {
  width: 6%;
  top: 29%;
  left: 3%;
  animation-delay: -11s;
}
.bg-puff.p5 {
  width: 12%;
  bottom: -1%;
  left: 59%;
}
.bg-puff.p6 {
  width: 14%;
  right: 2%;
  top: 10%;
  animation-delay: -7s;
}
.theme-night .bg-puff {
  opacity: 0.52;
  filter: brightness(0.7) hue-rotate(35deg);
}
.theme-night ~ .stage-zone .landmass,
.theme-night ~ .stage-zone .placed img {
  filter: brightness(0.76) hue-rotate(18deg) saturate(0.83) drop-shadow(0 10px 40px #cc99ff69);
}
.sky-layer > i {
  width: 10px;
  height: 12px;
  position: absolute;
  clip-path: polygon(47% 0, 64% 38%, 100% 52%, 65% 64%, 51% 100%, 36% 64%, 0 52%, 34% 39%);
  background: #fff;
  animation: twinkle 3s ease-in-out alternate infinite;
}
.theme-night i {
  height: 15px;
  width: 13px;
}
@keyframes cloud-move {
  to {
    translate: 29px -5px;
  }
}
@keyframes twinkle {
  0% {
    scale: 0.45;
    opacity: 0.3;
  }
  to {
    scale: 1.04;
    opacity: 0.88;
  }
}
.stage-zone {
  position: absolute;
  inset: 55px 0 119px;
  display: grid;
  place-items: center;
  grid-template-columns: 100%;
  grid-template-rows: 100%;
  pointer-events: none;
  transition:
    right 0.35s,
    left 0.35s;
  container-type: size;
}
.island-canvas {
  position: relative;
  width: min(107cqw, 150cqh);
  aspect-ratio: 4/3;
  max-width: 1220px;
  pointer-events: auto;
  user-select: none;
  isolation: isolate;
  touch-action: none;
  container-type: inline-size;
}
.island-canvas.placing {
  cursor: crosshair;
}
.landmass {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  filter: drop-shadow(0 2.4cqw 2.9cqw #4c6a9c33);
  transition: filter 0.7s;
  pointer-events: none;
}
.island-canvas:before {
  content: '';
  position: absolute;
  left: 11%;
  right: 11%;
  height: 22%;
  bottom: 2%;
  border-radius: 100%;
  background: radial-gradient(ellipse, #265ba848 0%, #709be133 40%, transparent 68%);
  filter: blur(1.5cqw);
  z-index: -1;
}
.universe .placed,
.weather {
  position: absolute;
  outline-offset: 0;
  display: block;
  padding: 0;
  border: 0;
  background: none;
  user-select: none;
  touch-action: none;
  line-height: 1;
}
.universe .placed,
.universe .placed:active:not(:disabled) {
  transform: translate(-50%, -92%);
  width: 15%;
  transition: width 0.6s cubic-bezier(0.36, 0.86, 0.27, 1.39);
  cursor: grab;
}
.universe .placed:active:not(:disabled) {
  cursor: grabbing;
}
.placed img,
.weather img {
  width: 100%;
  display: block;
  position: relative;
  pointer-events: none;
}
.placed img {
  transition: filter 0.25s;
  filter: drop-shadow(0 0.55cqw 0.15cqw #573e3a23);
}
.placed:hover img {
  filter: brightness(1.04) drop-shadow(0 0.4cqw 0.35cqw #fff9);
}
.placed-shadow {
  position: absolute;
  width: 55%;
  bottom: 5%;
  left: 22%;
  height: 10%;
  border-radius: 100%;
  filter: blur(0.39cqw);
  background: #4b442f;
}
.universe .placed.doodle {
  transform: translate(-50%, -93%);
}
.placed.doodle img {
  filter: drop-shadow(0.28cqw 0.46cqw 0.15cqw #533c573d);
}
.placed.mushroom,
.placed.flowers {
  width: 9%;
}
.placed.hut {
  width: 22%;
}
.geo-rock,
.geo-pond {
  display: inline-block;
  width: 100%;
  height: auto;
  aspect-ratio: 1.85;
  border-radius: 60% 51% 62% 48%;
  background:
    radial-gradient(ellipse at 30% 42%, #b5f8ff 0 5%, transparent 6%), linear-gradient(135deg, #29badb, #72e1fa);
  box-shadow:
    inset 0 0.8cqw #127ca844,
    0 0.2cqw #9a992e;
}
.geo-rock {
  aspect-ratio: 1;
  background: linear-gradient(143deg, #f9fdff 0 37%, #a7afc6 39% 60%, #79839f 60%);
  clip-path: polygon(10% 86%, 37% 15%, 52% 7%, 68% 28%, 95% 79%, 81% 91%, 28% 98%);
}
.pet-name,
.doze {
  position: absolute;
  white-space: nowrap;
  left: 50%;
  transform: translateX(-50%);
  top: -20px;
  max-width: 130px;
  text-overflow: ellipsis;
  overflow: hidden;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 650;
  color: #594597;
  background: #fff9;
  padding: 5px 10px;
}
.doze {
  left: 82%;
  background: none;
  top: -2%;
  font-size: clamp(14px, 2.4cqw, 26px);
}
.fairy-wings {
  position: absolute;
  left: -9%;
  width: 118%;
  bottom: 25%;
  display: flex;
  justify-content: space-between;
}
.fairy-wings i {
  display: block;
  width: 40%;
  aspect-ratio: 1.2;
  background: white;
  box-shadow: 0 0 2cqw white;
  border-radius: 15% 80%;
  animation: wing 0.22s ease-in infinite alternate;
}
.fairy-wings i + i {
  border-radius: 80% 15%;
}
@keyframes wing {
  to {
    scale: y 0.54;
    transform: translateY(-13%);
  }
}
.weather {
  width: 9%;
  pointer-events: none;
}
.weather.pick-up {
  pointer-events: auto;
  cursor: pointer;
  width: 7.3%;
}
.weather.pick-up:hover img {
  filter: brightness(1.15);
  scale: 1.1;
}
.weather.carrot,
.weather.star {
  width: 5.7%;
}
.weather.fx-snow {
  width: 0.9%;
  height: 1.2%;
  border-radius: 50%;
  background: white;
  box-shadow: 0 0 5px white;
}
.weather.fx-drop {
  background: linear-gradient(#fff0, #1cb0fa);
  width: 0.45%;
  height: 5%;
  border-radius: 99px;
}
.weather.fx-heart {
  font-size: 3.3cqw;
  color: #ff5577;
  width: auto;
  text-shadow: 0 0.2cqw 0.2cqw white;
}
.rainbow-arch {
  position: absolute;
  top: -5%;
  left: 19%;
  width: 62%;
  height: 42%;
  overflow: hidden;
  z-index: -1;
}
.rainbow-arch:before {
  content: '';
  display: block;
  width: 80%;
  margin: 12% 9% 0;
  aspect-ratio: 1;
  border-radius: 100%;
  box-shadow:
    0 0 0 1.1cqw #ac77f6,
    0 0 0 2.2cqw #4dbdf8,
    0 0 0 3.3cqw #8be5aa,
    0 0 0 4.4cqw #ffe368,
    0 0 0 5.5cqw #ff8368;
  opacity: 0.8;
}
.kiln i {
  display: block;
  width: 2%;
  aspect-ratio: 1;
  position: absolute;
  left: 44.5%;
  top: 15%;
  background: white;
  opacity: 0;
  border-radius: 50%;
  animation: smoke 3.3s infinite;
  filter: blur(0.27cqw);
}
@keyframes smoke {
  0% {
    translate: 0 0;
    opacity: 0.8;
    scale: 0.3;
  }
  100% {
    translate: 200% -400%;
    scale: 2;
    opacity: 0;
  }
}
.falls {
  position: absolute;
  bottom: 2.4%;
  left: 59.7%;
  width: 11%;
  height: 24%;
  overflow: hidden;
  pointer-events: none;
}
.falls b {
  position: absolute;
  height: 19%;
  width: 4%;
  border-radius: 10px;
  background: #edffff7a;
  animation: flowing 1.45s infinite linear;
}
@keyframes flowing {
  0% {
    transform: translateY(-120%);
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
  100% {
    transform: translateY(518%);
    opacity: 0;
  }
}
.paused * {
  animation-play-state: paused !important;
}
.stand button,
.stand summary {
  color: #494573;
  background: #fff;
  border: none;
  border-radius: 20px;
  padding: 9px 16px;
  font: inherit;
  cursor: pointer;
  font-size: 14px;
}
.stand button.placed,
.stand .weather.pick-up {
  background: none;
  padding: 0;
}
.stand-head,
.stand-controls {
  position: absolute;
  z-index: 10;
  left: 50%;
  translate: -50% 0;
  max-width: 95vw;
  width: max-content;
  text-align: center;
}
.stand-head {
  display: flex;
  align-items: center;
  gap: 12px;
  top: 15px;
}
.stand-head strong {
  padding: 10px 16px;
  border-radius: 18px;
  background: #ffffffd8;
}
.stand-controls {
  bottom: 22px;
}
.stand-controls > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.stand-controls p {
  display: inline-block;
  border-radius: 15px;
  background: #fff;
  padding: 6px 13px;
}
.stand-controls details[open] {
  background: #f9f6ff;
  padding: 6px;
  border-radius: 10px;
  max-height: 30vh;
  overflow: auto;
}
@media (max-width: 700px) {
  .island-canvas {
    width: min(112cqw, 143cqh);
  }
  .orbital-sun {
    top: 18%;
  }
  .bg-puff.p2 {
    width: 24%;
    top: 22%;
  }
  .bg-puff.p3 {
    width: 25%;
    left: 70%;
    top: 24%;
  }
  .bg-puff.p0 {
    width: 32%;
    bottom: 22%;
  }
  .stand .stage-zone {
    bottom: 175px;
  }
  .stand-head strong {
    font-size: 13px;
    max-width: 48vw;
  }
  .stand-head button {
    font-size: 12px;
    padding: 9px;
  }
  .stand-controls button {
    font-size: 12px;
    padding: 9px;
  }
}
.breathe > img {
  animation: pet-breath 3s ease-in-out infinite;
}
.paused .breathe > img {
  animation-play-state: paused;
}
@keyframes pet-breath {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -1.8%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .universe *,
  .universe *::after,
  .universe *::before {
    animation: none !important;
    transition: none !important;
  }
}
`,b=`.canvas-stage,
.tiny-scene,
.story-set {
  display: block;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  aspect-ratio: 16/9;
  user-select: none;
  container-type: inline-size;
  line-height: 1.4;
}
.canvas-stage *,
.tiny-scene * {
  box-sizing: border-box;
}
.story-set {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(#71c5fa, #d4f8ff 57%, #fffbdf);
  pointer-events: none;
}
.story-set.set-ocean {
  background: linear-gradient(165deg, #44e1ee, #269ae0 37%, #084f97);
}
.story-set.set-forest {
  background: linear-gradient(#84d9ff, #fffad3);
}
.story-set.set-space {
  background: radial-gradient(ellipse at 80% 65%, #b781f1, #5741bd 53%, #272266);
  background-color: #3b3887;
}
.story-set.set-candy {
  background: linear-gradient(#ffc2d7, #ffefd9);
}
.story-set.set-desert,
.story-set.sky-sunset:not(.set-paper) {
  background: linear-gradient(#ec8c90, #ffcd91 40%, #fffccb);
}
.story-set.sky-night:not(.set-paper) {
  background: linear-gradient(#27205f, #5a58a3);
}
.story-set img,
.set-light {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.set-light {
  background: radial-gradient(ellipse at 48% 47%, transparent 45%, #1426561a 125%);
}
.sky-sunset .set-light {
  background:
    radial-gradient(circle at 68% 11%, #fff79fda 0, #fff67970 4%, transparent 30%),
    linear-gradient(#ff925933, #e55c6654);
  mix-blend-mode: hard-light;
}
.sky-night .set-light {
  background: linear-gradient(#151a61b8, #37307a75);
}
.set-ocean .set-light {
  background:
    linear-gradient(
      110deg,
      transparent 12%,
      #aaffff26 14%,
      transparent 24%,
      #c4ffff2b 31%,
      transparent 39%,
      #caffff22 45%,
      transparent 52%
    ),
    linear-gradient(#1baffc42, #2cc5d133 66%, #126fed15);
}
.sky-rain .set-light {
  background: linear-gradient(#4a609e70, #468ace33);
}
.set-paper .set-light {
  background: none;
}
.story-set i {
  position: absolute;
  display: block;
  border-radius: 50%;
  width: 0.53cqw;
  aspect-ratio: 1;
  background: #fff9;
  animation: scene-dust 3s infinite ease-in-out;
}
.sky-bubble i {
  width: 1.8cqw;
  background:
    radial-gradient(circle at 35% 25%, white 0 8%, transparent 16%),
    linear-gradient(140deg, #ffffff45, transparent 52%, #ffffff69);
  border: 0.12cqw solid #e6ffff94;
  box-shadow: inset 0 -0.25cqw 0.4cqw #c5f9ff55;
  animation-name: bubble-up;
  animation-timing-function: linear;
}
.sky-bubble i:nth-of-type(3n) {
  width: 3cqw;
}
.sky-bubble i:nth-of-type(4n) {
  width: 0.95cqw;
}
.sky-rain i {
  width: 0.21cqw;
  height: 2.6cqw;
  background: #b6e2ffb8;
  border-radius: 1cqw;
  animation-name: scene-rain;
  animation-timing-function: linear;
}
.sky-snow i {
  width: 0.79cqw;
  animation-name: scene-snow;
  animation-timing-function: linear;
}
.sky-night i,
.sky-spark i {
  width: 0.97cqw;
  background: #fffde1;
  clip-path: polygon(50% 0%, 60% 36%, 100% 50%, 60% 63%, 50% 100%, 38% 63%, 0 50%, 38% 36%);
}
.sky-spark i:nth-of-type(4n) {
  clip-path: none;
  width: 2.8cqw;
  height: 0.18cqw;
  animation-name: scene-comet;
  background: linear-gradient(90deg, #fff7c4, transparent);
  transform: rotate(-35deg);
}
@keyframes bubble-up {
  0% {
    opacity: 0;
    transform: translate(0, 29cqw);
  }
  25%,
  78% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(2cqw, -45cqw);
  }
}
@keyframes scene-rain {
  from {
    transform: rotate(9deg);
  }
  to {
    transform: translate(-9cqw, 65cqw) rotate(9deg);
  }
}
@keyframes scene-snow {
  from {
    transform: translate(3cqw, 0);
  }
  to {
    transform: translate(-5cqw, 63cqw);
  }
}
@keyframes scene-dust {
  0%,
  100% {
    opacity: 0.22;
    scale: 0.45;
  }
  45% {
    opacity: 0.94;
    scale: 1.25;
  }
}
@keyframes scene-comet {
  0% {
    opacity: 0;
    translate: 0 0;
  }
  11% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
    translate: -24cqw 18cqw;
  }
}
.tiny-scene {
  border-radius: 12px;
  width: 100%;
}
.tiny-hero {
  position: absolute;
  width: 27%;
  top: 33%;
  left: 38%;
  filter: drop-shadow(1px 3px 3px #19155544);
}
.canvas-stage {
  width: 100%;
  border-radius: 21px;
  touch-action: none;
  overflow: hidden;
  min-width: 0;
}
.stage-live {
  cursor: crosshair;
}
.scene-actor {
  display: contents;
}
.scene-piece,
.canvas-stage button.scene-piece {
  position: absolute;
  display: block;
  aspect-ratio: 1;
  translate: -50% -50%;
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  color: #2f2854;
  cursor: inherit;
  pointer-events: none;
  touch-action: none;
  line-height: 1;
  transition: none;
}
.canvas-stage button.scene-piece {
  pointer-events: auto;
  cursor: grab;
}
.canvas-stage button.scene-piece:active {
  cursor: grabbing;
  transform: none;
}
.scene-piece img {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 0.44cqw 0.42cqw #26234d35);
}
.scene-piece.piece-active,
.scene-piece:focus-visible,
.stage-design .scene-piece:hover {
  outline: 0.28cqw dashed #ffffff;
  box-shadow: 0 0 0 0.43cqw #7036fb;
  border-radius: 25%;
  background: #ffffff21;
}
.piece-prize:before,
.piece-danger:before {
  content: '';
  position: absolute;
  inset: 4%;
  background: #fffb8552;
  border: 0.27cqw solid #fff6a4;
  border-radius: 50%;
  box-shadow:
    0 0 1.2cqw #ffca00,
    0 0 0 0.15cqw #f4a507;
}
.piece-danger:before {
  box-shadow:
    0 0 0.75cqw #fc433a40,
    0 0 0 0.2cqw #e93251;
  background: #ff234638;
  border-color: #ffd6dd;
}
.piece-prize img,
.piece-danger img {
  inset: 9%;
  width: 82%;
  height: 82%;
}
.piece-hero img {
  transform-origin: center 78%;
  transform: rotate(var(--angle)) scaleY(var(--lean));
  filter: drop-shadow(0 0.65cqw 0.42cqw #30244840);
}
.piece-hero:before,
.piece-friend:before {
  content: '';
  position: absolute;
  top: 86%;
  left: 21%;
  width: 58%;
  height: 10%;
  border-radius: 50%;
  background: #39275538;
  filter: blur(0.32cqw);
}
.hero-tag,
.scene-pop,
.scene-say,
.piece-mark b,
.sleep-pop {
  position: absolute;
  z-index: 181;
  width: max-content;
  max-width: 24cqw;
  border: 0;
  border-radius: 1.7cqw;
  color: #342d5a;
  background: white;
  padding: 0.58cqw 1.14cqw;
  font-size: clamp(10px, 1.62cqw, 17px);
  font-weight: 760;
  line-height: 1.35;
  left: 50%;
  translate: -50% 0;
  bottom: 100%;
  box-shadow: 0 0.38cqw 0.86cqw #4d395f22;
  overflow-wrap: anywhere;
  pointer-events: none;
}
.hero-tag {
  bottom: -14%;
  border: 1px solid white;
  font-size: clamp(9px, 1.35cqw, 14px);
  padding: 0.27cqw 1.1cqw;
  max-width: 25cqw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #643dce;
  background: #f8f4ffed;
}
.scene-say {
  bottom: auto;
  max-width: 30cqw;
  text-align: center;
}
.scene-pop {
  max-width: 22cqw;
  max-height: 8cqw;
  text-overflow: ellipsis;
  overflow: hidden;
  text-align: center;
}
.running .piece-hero img {
  animation: little-stride 0.26s ease-in-out infinite alternate;
}
.invincible .piece-hero img {
  animation: little-rest 0.75s linear infinite alternate;
}
@keyframes little-stride {
  from {
    rotate: -5deg;
    translate: 0 -4%;
  }
  to {
    rotate: 5deg;
    translate: 0 3%;
  }
}
@keyframes little-rest {
  0%,
  80% {
    opacity: 0.59;
  }
  100% {
    opacity: 1;
  }
}
.scene-path {
  position: absolute;
  inset: 0;
  z-index: 135;
  pointer-events: none;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 1px 2px #20245682);
}
.canvas-stage .piece-mark {
  border-radius: 50%;
  background: #a788ffa3;
  outline: 0.22cqw dashed white;
  z-index: 171 !important;
}
.piece-mark img {
  opacity: 0.65;
}
.piece-mark b {
  border-radius: 1cqw;
  bottom: -1.1em;
  padding: 0.22em 0.74em;
  color: #6c45dc;
}
.stage-paused * {
  animation-play-state: paused !important;
}
.pick-particle {
  position: absolute;
  pointer-events: none;
  z-index: 184;
  width: 3%;
  translate: -50% -50%;
}
.scene-rainbow {
  position: absolute;
  left: 25%;
  top: 10%;
  width: 50%;
  aspect-ratio: 2;
  border-radius: 40cqw 40cqw 0 0;
  background: radial-gradient(
    ellipse at 50% 100%,
    transparent 48%,
    #ae84ff 49% 54%,
    #51b7fa 55% 60%,
    #54ce90 61% 66%,
    #ffed64 67% 72%,
    #fdad4f 73% 78%,
    #fd7774 79%
  );
  opacity: 0.87;
}
@media (prefers-reduced-motion: reduce) {
  .story-set i,
  .scene-actor .piece-hero img {
    animation: none;
  }
}

.protection {
  position: absolute;
  inset: -7%;
  border: 0.38cqw solid #ddfdff;
  background: #a6edff52;
  box-shadow:
    inset 0 0 1.4cqw #fff8,
    0 0 1cqw #7dfff9;
  border-radius: 50%;
}

.canvas-stage button.interactive-piece {
  cursor: pointer;
  pointer-events: auto;
}
.interactive-piece img {
  filter: drop-shadow(0 0 0.7cqw #ffed6b) drop-shadow(0 0 0.2cqw white);
}
.interactive-piece:hover img {
  transform: scale(1.1);
}
.touch-badge {
  position: absolute;
  right: 5%;
  top: 11%;
  width: 2.8cqw;
  height: 2.8cqw;
  background: #ffdf61;
  border: 0.2cqw solid white;
  color: #83460e;
  line-height: 2.4cqw;
  font-size: 1.8cqw;
  border-radius: 50%;
  animation: touch-idea 1.7s ease-in-out infinite alternate;
}
@keyframes touch-idea {
  from {
    transform: scale(0.83);
  }
  to {
    transform: scale(1.16);
  }
}
@media (prefers-reduced-motion: reduce) {
  .touch-badge {
    animation: none;
  }
}
.support-cast .scene-piece img {
  transform: rotate(var(--rotation));
  transform-origin: center 80%;
}
.support-cast .in-spotlight {
  z-index: 131 !important;
}
.in-spotlight img {
  filter: drop-shadow(0 0 0.8cqw #fff7b3);
}
.speaker-label {
  background: #ffeda7;
  color: #522e16;
  padding: 0.3em 0.8em;
  border-radius: 13px;
  font-size: 13px;
  margin-right: 9px;
}
.meet-target .meet-tag {
  position: absolute;
  bottom: -6%;
  left: 50%;
  translate: -50% 0;
  color: #076049;
  font-weight: 800;
  white-space: nowrap;
  background: #d5ffec;
  border: 0.16cqw solid #fff;
  border-radius: 3cqw;
  font-size: clamp(9px, 1.45cqw, 17px);
  padding: 0.43cqw 1cqw;
  pointer-events: none;
  box-shadow: 0 0.3cqw 0.9cqw #19594c24;
}
.scene-piece.meet-target img {
  filter: drop-shadow(0 0 0.45cqw #fff) drop-shadow(0 0.42cqw 0.75cqw #0d826d77);
}
.joining-hands,
.duet-heart,
.finale-hut {
  position: absolute;
  pointer-events: none;
}
.joining-hands {
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 112;
  filter: drop-shadow(0 0.15cqw 0.2cqw #65382677);
}
.ending-friend .scene-piece {
  z-index: 125 !important;
}
.duet-heart {
  translate: -50% -50%;
  z-index: 150;
  filter: drop-shadow(0 0.25cqw 0.25cqw #8c143740);
}
.finale-hut {
  translate: -50% -50%;
  width: 33%;
  z-index: 6;
  filter: drop-shadow(0 0.7cqw 0.7cqw #39203e45);
}
`,v=`.story-theater {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100dvh;
  background: radial-gradient(ellipse at 60% 0%, #574790 0, #29264d 58%, #1d1b32);
  font:
    600 15px/1.5 Nunito,
    'PingFang SC',
    'Microsoft YaHei',
    system-ui,
    sans-serif;
  color: white;
  outline: none;
  padding: 17px clamp(14px, 3.8vw, 66px) 26px;
  isolation: isolate;
  box-sizing: border-box;
}
.story-theater.embedded-theater {
  min-height: calc(100dvh - 70px);
  overflow: auto;
  width: 100%;
  flex: 1;
}
.story-theater * {
  box-sizing: border-box;
}
.story-theater button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font: inherit;
  cursor: pointer;
  color: inherit;
  border: 1px solid #ffffff2b;
  border-radius: 13px;
  background: #ffffff0d;
  padding: 9px 13px;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}
.story-theater button:hover {
  background: #ffffff20;
}
.story-theater button:focus-visible {
  outline: 3px solid #ffe26e;
  outline-offset: 3px;
}
.screen-tools,
.scene-info,
.scene-info > div,
.scene-info strong,
.scene-info span,
.screen-below,
.route-choices,
.show-track,
.won-text strong {
  display: flex;
  align-items: center;
  gap: 10px;
}
.screen-tools {
  width: 100%;
  margin-bottom: clamp(8px, 2.5vh, 26px);
}
.screen-tools b,
.scene-info strong {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.screen-tools b {
  padding-left: 5px;
  font-weight: 750;
  font-size: 16px;
}
.screen-tools i {
  flex: 1;
}
.show-frame {
  width: min(100%, 1180px, calc((100dvh - 288px) * 1.7778));
  min-width: min(100%, 630px);
  margin: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.show-frame .canvas-stage {
  box-shadow:
    0 18px 60px #0d0c2852,
    0 0 0 4px #ffffff26;
}
.scene-info {
  justify-content: space-between;
  padding: 0 1px;
}
.scene-info strong {
  font-size: 17px;
  display: block;
}
.scene-info small {
  color: #ddd3ff;
  font-size: 14px;
  margin-right: 12px;
}
.scene-info span {
  border-radius: 99px;
  background: #1e183d6b;
  padding: 5px 14px;
  gap: 7px;
  color: #fff;
  font-size: 16px;
  white-space: nowrap;
}
.scene-info .lives svg {
  color: #ff799d;
}
.scene-progress {
  border-radius: 4px;
  background: #ffffff1a;
  height: 4px;
  margin: 3px 0 0;
}
.scene-progress i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #ffdb56;
}
.screen-below {
  min-height: 72px;
  justify-content: space-between;
  padding: 0 1px;
  line-height: 1.5;
  gap: 16px;
}
.screen-below strong {
  font-size: clamp(15px, 1.61vw, 20px);
  font-weight: 750;
  overflow-wrap: anywhere;
}
.screen-below small {
  display: block;
  color: #c0b9df;
  margin-top: 5px;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.screen-below .screen-go {
  font-size: 16px;
  font-weight: 800;
  background: #ffdf61;
  border: none;
  color: #31244e;
  box-shadow: 0 4px #eaaa39;
  padding: 12px 23px;
  border-radius: 17px;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.screen-below .screen-go:hover {
  background: #ffe984;
}
.route-choices {
  flex-wrap: wrap;
  justify-content: flex-end;
  flex-shrink: 0;
  max-width: 57%;
  gap: 13px;
}
.route-choices button:nth-child(2) {
  background: #f3ebff;
  box-shadow: 0 4px #bfa8ff;
}
.route-choices button:nth-child(3) {
  background: #b7ffce;
  box-shadow: 0 4px #71ce9f;
}
.won-text strong {
  color: #ffe583;
}
.show-track {
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  color: #aca2cd;
  font-size: 12px;
}
.show-track [aria-current] {
  color: #fff;
  font-weight: 850;
}
@media (max-width: 740px) {
  .story-theater {
    padding: 12px;
    min-height: 100dvh;
  }
  .screen-tools {
    gap: 6px;
    margin-bottom: 8px;
  }
  .screen-tools b {
    font-size: 13px;
  }
  .screen-tools button {
    padding: 8px 10px;
    font-size: 13px;
    border-radius: 12px;
  }
  .screen-tools button span {
    display: none;
  }
  .show-frame {
    gap: 9px;
    margin: 5vh auto auto;
  }
  .show-frame .canvas-stage {
    border-radius: 16px;
  }
  .scene-info strong {
    font-size: 14px;
  }
  .scene-info small {
    font-size: 12px;
    margin-right: 5px;
  }
  .scene-info span {
    font-size: 13px;
    padding: 5px 9px;
  }
  .screen-below {
    flex-direction: column;
    align-items: stretch;
    gap: 13px;
    margin: 5px 1px 13px;
  }
  .screen-below .screen-go {
    font-size: 15px;
    flex: 1;
    padding: 11px 13px;
  }
  .screen-below small {
    font-size: 12px;
  }
  .route-choices {
    max-width: 100%;
    justify-content: center;
  }
  .route-choices button {
    min-width: min(130px, 100%);
  }
}
@media (orientation: landscape) and (max-height: 580px) {
  .story-theater {
    position: relative;
    padding: 6px;
    padding-left: 8px;
    min-height: 100dvh;
  }
  .show-frame {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(150px, 27vw, 245px);
    grid-template-rows: auto 1fr auto;
    width: 100%;
    min-width: 0;
    gap: 6px 14px;
  }
  .screen-tools {
    position: absolute;
    right: 7px;
    top: 7px;
    width: clamp(150px, 27vw, 245px);
    justify-content: end;
    gap: 4px;
  }
  .screen-tools b,
  .screen-tools i,
  .screen-tools span,
  .show-track,
  .scene-info small {
    display: none;
  }
  .screen-tools button {
    padding: 6px;
    font-size: 12px;
  }
  .scene-info,
  .screen-below {
    grid-column: 2;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }
  .scene-info {
    margin-top: 42px;
    font-size: 12px;
  }
  .scene-info strong {
    font-size: 13px;
  }
  .scene-info span {
    font-size: 12px;
    padding: 3px 7px;
  }
  .screen-below {
    justify-content: start;
    gap: 7px;
  }
  .screen-below strong,
  .screen-below small {
    font-size: 12px;
  }
  .screen-below .screen-go {
    font-size: 13px;
    padding: 7px 9px;
    flex: 0 0 auto;
  }
  .show-frame .canvas-stage {
    grid-row: 1/4;
    grid-column: 1;
    max-width: calc((100dvh - 32px) * 1.777);
    align-self: center;
    justify-self: center;
  }
  .scene-progress {
    grid-column: 2;
    grid-row: 3;
  }
  .route-choices {
    justify-content: start;
    max-width: 100%;
  }
}

.fired-rules {
  font-size: 12px;
  color: #b0ffea;
  text-align: center;
}

.story-bag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  font-size: 14px;
  color: #efeaff;
}
.story-bag span {
  background: #fff2bc;
  color: #70460a;
  border-radius: 20px;
  padding: 4px 9px;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.story-bag small {
  color: #ded3fe;
}
.screen-below .screen-go:disabled {
  cursor: default;
  opacity: 0.56;
}
@media (orientation: landscape) and (max-height: 580px) {
  .story-bag {
    grid-column: 2;
    grid-row: 3;
    font-size: 12px;
  }
}
`;async function k(r,n){const o={},a=n.mode==="story"?n.story:null,s=a?Array.from(new Set(["star","heart","momo",...a.scenes.flatMap(e=>[...e.place==="paper"||e.place==="dream"?[]:["set-"+e.place],...e.finale?.action==="home"?["hut"]:[],...e.finale?.place&&!["paper","dream"].includes(e.finale.place)?["set-"+e.finale.place]:[],...e.objects.filter(t=>!t.source.startsWith("@")).map(t=>t.source)])])):["island","momo","carrot","candy","star","puff","tree1","tree2","tree4","hut","mushroom","flowers"];await Promise.all(s.map(async e=>{const t=await fetch("./art/"+e+".webp");if(!t.ok)throw Error("部分场景素材无法载入。");const i=new Uint8Array(await t.arrayBuffer());let u="";for(let l=0;l<i.length;l+=16e3)u+=String.fromCharCode(...i.subarray(l,l+16e3));o[e]="data:image/webp;base64,"+btoa(u)}));const c=new Set(a?.scenes.flatMap(e=>[e.hero,...e.objects.filter(t=>t.source.startsWith("@")).map(t=>t.source.slice(1))])),f=n.things.filter(e=>!a||c.has(e.id)).map(({original:e,...t})=>t),d=JSON.stringify({world:{theme:n.theme,things:f,mode:n.mode,story:a},pictures:o}).replace(/</g,"\\u003c"),p='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+r.replace(/[<&]/g,"")+" · Mori</title><style>"+(a?b+v:y)+'</style></head><body style="margin:0"><div id="root"></div><script type="application/json" id="island-config">'+d+"<\/script><script>"+h(a?{...n,rules:[]}:n)+"<\/script><script>"+g.replace(/<\/script/gi,"<\\/script")+"<\/script></body></html>";m(r+".html",new Blob([p],{type:"text/html;charset=UTF-8"}))}export{k as exportIsland};

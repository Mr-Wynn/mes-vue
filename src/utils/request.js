import axios from 'axios';
import { Message } from 'element-ui';

axios.defaults.timeout = 5000;//设置超时时间
axios.interceptors.request.use(
    config => {

        config.headers.Authorization = sessionStorage.getItem("token");//把localStorage的token放在Authorization里

        return config;
    },
    function(err) {
        console.log(err);
        return Promise.reject();
    }
);
axios.interceptors.response.use(
    response => {return response},
    error => {
        console.log(error.response.data.message);
        Message.error(error.response.data.message);
        return Promise.reject();

    }
);

// const service = axios.create({
//     // process.env.NODE_ENV === 'development' 来判断是否开发环境
//     // easy-mock服务挂了，暂时不使用了
//     // baseURL: 'https://www.easy-mock.com/mock/592501a391470c0ac1fab128',
//     timeout: 5000
// });
//
// service.interceptors.request.use(
//     config => {
//         console.log(localStorage.getItem("token"));
//         console.log(1111);
//         config.headers['Authorization'] = localStorage.getItem("token");
//         return config;
//     },
//     error => {
//         console.log(error);
//         return Promise.reject();
//     }
// );
//
// service.interceptors.response.use(
//     response => {
//         if (response.status === 200) {
//             return response.data;
//         } else {
//             Promise.reject();
//         }
//     },
//     error => {
//         console.log(error);
//         return Promise.reject();
//     }
// );
//
// Vue.prototype.$axios=axios

export default axios
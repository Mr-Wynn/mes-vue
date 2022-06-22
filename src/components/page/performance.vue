<template>
    <div>
        <div class="crumbs">
            <el-breadcrumb separator="/">
                <el-breadcrumb-item>
                    <i class="el-icon-lx-cascades">设备台账</i>
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>
        <div class="container">
            <div class="handle-box">
                <el-select v-model="query.equipName" placeholder="设备名称" class="handle-select mr10">
                    <el-option
                            v-for="item in equipNameList"
                            :key="item"
                            :label="item"
                            :value="item">
                    </el-option>
                </el-select>
                <el-select v-model="query.productLine" placeholder="所在产线" class="handle-select mr10">
                    <el-option
                            v-for="item in productLine"
                            :key="item.id"
                            :label="item.lineName"
                            :value="item.id">
                    </el-option>
                </el-select>
                <el-input v-model="query.equipNum" placeholder="输入编号查询" class="handle-input mr10"></el-input>
                <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
                <!--        增加记录        -->
                <el-button type="primary" icon="el-icon-zoom-in" @click="handleAdd">添加</el-button>
                <el-button icon="el-icon-download" @click="exportExcel">导出</el-button>
                <el-button type="primary" icon="el-icon-delete" class="handle-del mr10" @click="delAllSelection">批量删除</el-button>

            </div>
        </div>
        <div class="bbb">
            <div class="aaa" ref="file" ></div>
        </div>



    </div>





</template>


<script>
window.JSZip = require("jszip");
import { fetchData } from '../../api/index';
let docx = require('docx-preview');
export default {
    name: 'bom_product',
    data() {
        return {
            query: {
                address: 'equip_no',
                name: '',
                pageIndex: 0,
                pageSize: 50
            },
            tableData: [],
            search:{},
            multipleSelection: [],
            delList: [],
            editVisible: false,
            addVisible: false,
            pageTotal: 0,
            form: {},
            idx: -1,
            id: -1
        };
    },

    created() {
        // this.getData();
        this.koko();
    },
    methods: {
        koko() {
            this.$axios.get('/api/equip/download', {
                responseType: 'arraybuffer',
            }).then(({data}) => {
                docx.renderAsync(data, this.$refs.file) // 获取到biob文件流，进行渲染到页面预览
            })
        },
    }
};
</script>

<style scoped>
.handle-box {
    margin-bottom: 0px;
}

.handle-select {
    width: 120px;
}

.handle-input {
    width: 300px;
    display: inline-block;
}
.table {
    width: 100%;
    font-size: 14px;
}
.red {
    color: #ff0000;
}
.mr10 {
    margin-right: 10px;
}
.table-td-thumb {
    display: block;
    margin: auto;
    width: 40px;
    height: 40px;
}
.aaa{
    padding-top: -10000px;

}
.bbb{
    width: 1400px;
    height: 800px;
text-align: center;

}


</style>

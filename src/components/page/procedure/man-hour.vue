<template>
    <div>
        <div class="crumbs">
            <el-breadcrumb separator="/">
                <el-breadcrumb-item>
                    <i class="el-icon-lx-cascades">产品工时</i>
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>
        <div class="container">
            <div class="handle-box">

                <el-input v-model="query.name"  placeholder="请输入工序名称"  class="handle-input mr10" ></el-input>

                <el-button type="primary" icon="el-icon-search" @click="getData">搜索</el-button>

            </div>
            <el-table
                    :data="tableData"
                    border
                    class="table"
                    id="out-table"
                    header-cell-class-name="table-header"
            >

                <el-table-column type="index" width="55" align="center" label="序号"></el-table-column>
                <el-table-column prop="name" align="center" label="工序" ></el-table-column>
                <el-table-column
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel"
                        align="center">
                    <template slot-scope="scope">
                        <span>{{scope.row.timingSummary[item.productModel]}}</span>
                    </template>
                </el-table-column>

                <el-table-column label="操作"  align="center">
                    <template slot-scope="scope">
                        <el-button
                                type="text"
                                icon="el-icon-folder-add"
                                @click="handleBomChild(scope.$index, scope.row)"
                        >添加</el-button>
                        <el-button
                                type="text"
                                icon="el-icon-edit"
                                @click="handleEdit(scope.$index, scope.row)"
                        >编辑</el-button>
                        <el-button
                                type="text"
                                icon="el-icon-delete"
                                class="red"
                                @click="handleDelete(scope.row)"
                        >删除</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pagination">
                <el-pagination
                        background
                        layout="total, prev, pager, next"
                        :current-page="query.pageIndex"
                        :page-size="query.pageSize"
                        :total="pageTotal"
                        @current-change="handlePageChange"
                        align="center"
                ></el-pagination>
            </div>
        </div>

    </div>
</template>

<script>
    export default {
        name: "man-hour",
        data(){
            return{
                query: {
                    name:'',
                    pageIndex: 1,
                    pageSize: 10
                },
                productList:[],
                tableData: [],

            }
        },
        created() {
            this.getProduct();
        },
        methods: {

            //获取产品
            getProduct() {
                this.$axios.get('/api/product/selectAll').then((res) => {
                    if (res.data.code !== "200") {
                        this.$message.error(res.data.message);
                    } else {
                        this.productList = res.data.data;
                        this.getData();
                    }
                })
            },
            //获取工时
            getData() {

                this.$axios.get('/api/procedure/selectAll').then(res=>{
                    if (res.data.code!=='200') {
                        this.$message.error(res.data.message);

                    }else {
                        this.pageSplit(res.data.data);

                    }
                });
            },

            //分页
            pageSplit(data){
                this.pageTotal=data.length;
                let start= (this.query.pageIndex-1)*this.query.pageSize;
                let end = this.query.pageIndex*this.query.pageSize<this.pageTotal?this.query.pageIndex*this.query.pageSize:this.pageTotal;
                this.tableData=[];
                for (let i=start;i<end;i++){
                    this.tableData[i-start]=data[i];
                }
            },
        },

    }
</script>

<style scoped>
    .handle-box {
        margin-bottom: 20px;
    }

    .handle-input {
        width: 200px;
        display: inline-block;
    }
    .table {
        width: 100%;
        font-size: 14px;
    }
    .mr10 {
        margin-right: 10px;
    }


</style>
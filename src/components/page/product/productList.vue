<template>

    <div>
        <div class="crumbs">
            <el-breadcrumb separator="/">
                <el-breadcrumb-item>
                    <i class="el-icon-lx-cascades">产品列表</i>
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>
        <div class="container">
            <div class="handle-box">
                <el-input v-model="query.productModel" placeholder="输入产品型号查询" class="handle-input mr10"></el-input>
                <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
                <!--        增加记录        -->
                <el-button type="primary" icon="el-icon-zoom-in" @click="handleAdd">添加</el-button>
                <el-button icon="el-icon-download" @click="exportExcel">导出</el-button>
                <el-button type="danger" icon="el-icon-delete" class="handle-del mr10" @click="delAllSelection">批量删除</el-button>


            </div>
            <el-table
                    :data="tableData"
                    border
                    class="table"
                    id="out-table"
                    ref="multipleTable"
                    header-cell-class-name="table-header"
                    @selection-change="handleSelectionChange"
            >
                <el-table-column type="selection" width="55" align="center"></el-table-column>

                <el-table-column type="index" width="55" align="center" label="序号"></el-table-column>
                <el-table-column prop="productModel" align="center" label="产品型号" ></el-table-column>
                <el-table-column prop="productName" align="center" label="产品名称" ></el-table-column>
                <el-table-column prop="ct" align="center" width="90" label="气候类型" ></el-table-column>
                <el-table-column prop="temperature"  align="center" label="温度范围" ></el-table-column>
                <el-table-column prop="cryogen" align="center" label="制冷剂"></el-table-column>
                <el-table-column prop="size" align="center" width="160" label="尺寸"></el-table-column>
                <el-table-column prop="voltage" align="center" width="90" label="额定电压" ></el-table-column>
                <el-table-column prop="price"  align="center" width="90" label="预售价格" ></el-table-column>
                <el-table-column label="操作"  align="center">
                    <template slot-scope="scope">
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

        <!-- 编辑弹出框 -->
        <el-dialog title="编辑" :visible.sync="editVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item prop="productModel" label="产品型号" ><el-input v-model="form.productModel"></el-input></el-form-item>
                <el-form-item prop="productName" label="产品名称"><el-input v-model="form.productName"></el-input></el-form-item>
                <el-form-item label="气候类型"><el-input v-model="form.ct"></el-input></el-form-item>
                <el-form-item label="温度范围"><el-input v-model="form.temperature"></el-input></el-form-item>
                <el-form-item label="制冷剂"><el-input v-model="form.cryogen"></el-input></el-form-item>
                <el-form-item label="尺寸"><el-input v-model="form.size"></el-input></el-form-item>
                <el-form-item label="额定电压"><el-input v-model="form.voltage"></el-input></el-form-item>
                <el-form-item label="预售价格"><el-input v-model="form.price"></el-input></el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="editVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveEdit">确 定</el-button>
            </span>
        </el-dialog>
        <!-- 添加弹出框 -->
        <el-dialog title="添加" :visible.sync="addVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item label="产品型号" prop="productModel"><el-input v-model="form.productModel"></el-input></el-form-item>
                <el-form-item label="产品名称" prop="productName"><el-input v-model="form.productName"></el-input></el-form-item>
                <el-form-item label="气候类型"><el-input v-model="form.ct"></el-input></el-form-item>
                <el-form-item label="温度范围"><el-input v-model="form.temperature"></el-input></el-form-item>
                <el-form-item label="制冷剂"><el-input v-model="form.cryogen"></el-input></el-form-item>
                <el-form-item label="尺寸"><el-input v-model="form.size"></el-input></el-form-item>
                <el-form-item label="额定电压"><el-input v-model="form.voltage"></el-input></el-form-item>
                <el-form-item label="价格"><el-input v-model="form.price"></el-input></el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="addVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveAdd">确 定</el-button>
            </span>
        </el-dialog>

    </div>
</template>

<script>
    import FileSaver from 'file-saver'
    import XLSX from 'xlsx'
    export default {
        name: "productList",
        data() {
            return {
                query: {
                    productModel:'',
                    pageIndex: 1,
                    pageSize: 10
                },
                tableData: [],
                multipleSelection: [],
                addVisible: false,
                editVisible: false,
                pageTotal: 0,
                flag:0,
                form: {},
                idx: -1,
                rules: {
                    productModel: [{ required: true, message: '请输入产品型号', trigger: 'blur' }],
                    productName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
                },

            };

        },
        created() {
            this.getData();

        },
        methods: {

            //批量删除
            delAllSelection(){
                const length = this.multipleSelection.length;
                if (length===0){
                    this.$message.warning("请选择要删除的产品");
                }else {

                    this.$confirm('确定要删除吗？', '提示', {
                        type: 'warning'
                    })
                        .then(() => {
                            for (let i = 0; i < length; i++) {

                                this.$axios.get('/api/product/delete?id=' + this.multipleSelection[i].id).then((res) => {
                                    if (res.data.code !== "200") {
                                        this.flag = 1;
                                    }
                                    this.getData();
                                });

                            }

                            if (this.flag === 1) {
                                this.$message.error("删除失败");
                            } else {
                                this.$message.success("删除成功");
                            }

                        })
                        .catch(() => {
                        });
                }
            },

            handleSelectionChange(val) {
                this.multipleSelection = val;
            },

            //获取数据
            getData() {
                this.$axios.get('/api/product/selectAll').then(res =>{
                    if (res.data.code!=='200') {
                        this.$message.error(res.data.message);

                    }else {
                        this.pageSplit(res.data.data);

                    }

                });
            },
            // 编辑操作
            handleEdit(index, row) {

                this.idx = index;
                this.form = row;
                this.editVisible = true;
            },
            // 删除操作
            handleDelete(row) {
                // 二次确认删除
                this.$confirm('确定要删除吗？', '提示', {
                    type: 'warning'
                })
                    .then(() => {

                        this.$axios.get('/api/product/delete?id='+row.id).then(res=>{
                            if(res.data.code==="200"){
                                this.$message.success(res.data.message);
                                this.getData();
                            }else {
                                this.$message.error(res.data.message);
                            }

                        })
                    })
                    .catch(() => {});
            },
            // 保存编辑
            saveEdit() {
                console.log(this.form);

                this.editVisible = false;
                this.$axios.post('/api/product/edit',this.form).then(res=>{
                    if(res.data.code==="200"){
                        this.$message.success(res.data.message);
                        this.getData();
                    }else {
                        this.$message.error(res.data.message);
                    }

                });
                this.$set(this.tableData, this.idx, this.form);
            },
            // 保存添加
            saveAdd() {
                this.$refs.form.validate(valid => {
                    if (valid) {
                        console.log(this.form);

                        this.addVisible = false;
                        this.$axios.post('/api/product/add',this.form).then(res=>{
                            if(res.data.code==='200'){
                                this.$message.success(res.data.message);
                                this.getData();
                            }else {
                                this.$message.error(res.data.message);
                            }
                            this.form={};
                        });
                    }
                    else {
                        this.$message.error('请检查输入');
                        console.log('error submit!!');
                        return false;
                    }
                })
            },
            // 触发搜索按钮
            handleSearch() {
                this.$axios.get('/api/product/search?productModel='+this.query.productModel).then(res =>{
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

            //添加操作
            handleAdd() {
                this.addVisible = true;
            },
            exportExcel () {
                /* out-table关联导出的dom节点  */
                var wb = XLSX.utils.table_to_book(document.querySelector('#out-table'));
                /* get binary string as output */
                var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'array' });
                try {
                    FileSaver.saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '产品列表.xlsx')
                } catch (e) { if (typeof console !== 'undefined') console.log(e, wbout) }
                return wbout
            },
            // 分页导航
            handlePageChange(val) {

                this.$set(this.query, 'pageIndex', val);
                this.getData();
            }

        }
    }
</script>

<style scoped>
    .handle-box {
        margin-bottom: 20px;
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
</style>